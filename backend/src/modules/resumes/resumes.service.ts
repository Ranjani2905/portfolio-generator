import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Resume, ResumeDocument } from "@/schemas/resume.schema";
import {
  ResumeExtraction,
  ResumeExtractionDocument,
} from "@/schemas/resume-extraction.schema";
import { Portfolio, PortfolioDocument } from "@/schemas/portfolio.schema";
import {
  PortfolioVersion,
  PortfolioVersionDocument,
} from "@/schemas/portfolio-version.schema";
import {
  AiGenerationLog,
  AiGenerationLogDocument,
} from "@/schemas/ai-generation-log.schema";
import {
  deletePrivateFile,
  detectMagicBytes,
  readPrivateFile,
  savePrivateFile,
  validateResumeFile,
} from "@/common/storage";
import {
  cleanInstructionalContent,
  evaluateAtsCompatibility,
  extractResumeText,
  type ExtractionOutput,
} from "@/common/resume-extractor";
import {
  alignResumeToTemplate,
  compareResumeData,
  extractStructuredPortfolioWithAI,
} from "@/common/ai-service";
import {
  calculateCompleteness,
  PortfolioDataSchema,
} from "@/common/portfolio-schema";
import { PortfoliosService } from "../portfolios/portfolios.service";

@Injectable()
export class ResumesService {
  private readonly logger = new Logger(ResumesService.name);

  constructor(
    @InjectModel(Resume.name) private resumeModel: Model<ResumeDocument>,
    @InjectModel(ResumeExtraction.name)
    private extractionModel: Model<ResumeExtractionDocument>,
    @InjectModel(Portfolio.name)
    private portfolioModel: Model<PortfolioDocument>,
    @InjectModel(PortfolioVersion.name)
    private versionModel: Model<PortfolioVersionDocument>,
    @InjectModel(AiGenerationLog.name)
    private aiLogModel: Model<AiGenerationLogDocument>,
    private portfoliosService: PortfoliosService
  ) {}

  async listByUser(userId: string): Promise<Record<string, unknown>> {
    const uid = new Types.ObjectId(userId);
    const docs = await this.resumeModel.find({ userId: uid }).sort({ createdAt: -1 });
    const resumes = await Promise.all(
      docs.map(async (doc) => {
        const [extractions, portfolios] = await Promise.all([
          this.extractionModel
            .find({ resumeId: doc._id })
            .sort({ createdAt: -1 })
            .limit(1),
          this.portfolioModel
            .find({ resumeId: doc._id })
            .select("title slug status"),
        ]);
        return {
          ...doc.toJSON(),
          extractions: extractions.map((e) => e.toJSON()),
          portfolios: portfolios.map((p) => p.toJSON()),
        };
      })
    );
    return { resumes };
  }

  async upload(
    userId: string,
    file: Express.Multer.File | undefined,
    consent: boolean
  ) {
    if (!consent) {
      throw new BadRequestException({
        error: "Please provide consent to parse your resume before uploading.",
      });
    }
    if (!file) {
      throw new BadRequestException({
        error: "Please attach a resume file (PDF, DOCX, PNG, or JPG).",
      });
    }

    const validation = validateResumeFile(
      file.originalname,
      file.mimetype,
      file.buffer
    );
    if (!validation.valid) {
      throw new BadRequestException({ error: validation.error });
    }

    const uid = new Types.ObjectId(userId);
    const existingCount = await this.resumeModel.countDocuments({ userId: uid });
    const saved = await savePrivateFile("resumes", validation.ext, file.buffer);

    const resume = await this.resumeModel.create({
      userId: uid,
      originalName: file.originalname,
      storedName: saved.storedName,
      storagePath: saved.storagePath,
      mimeType: file.mimetype || `application/${validation.kind.toLowerCase()}`,
      fileSize: file.buffer.length,
      fileHash: saved.fileHash,
      status: "UPLOADED",
      consentGiven: true,
      version: existingCount + 1,
      fileData: file.buffer,
    });

    return { resume: resume.toJSON(), detectedKind: validation.kind };
  }

  async process(
    user: { id: string; name: string },
    resumeId: string,
    options: { comparePortfolioId?: string; templateId?: string }
  ) {
    if (!Types.ObjectId.isValid(resumeId)) {
      throw new NotFoundException({ error: "Resume not found" });
    }
    const uid = new Types.ObjectId(user.id);
    const resume = await this.resumeModel.findOne({
      _id: new Types.ObjectId(resumeId),
      userId: uid,
    });
    if (!resume) {
      throw new NotFoundException({ error: "Resume not found" });
    }

    const startedAt = Date.now();
    const templateId = options.templateId?.trim() || "auto";

    try {
      resume.status = "EXTRACTING";
      resume.errorMessage = null;
      await resume.save();

      // Reuse already-extracted raw text for this resume or an identical fileHash belonging to this user
      let extracted: ExtractionOutput | null = null;
      const ownExisting = await this.extractionModel
        .findOne({ resumeId: resume._id })
        .sort({ createdAt: -1 });

      let cachedRawText = ownExisting?.rawText || "";
      let cachedMethod = (ownExisting?.extractionMethod ||
        "PDF_TEXT") as ExtractionOutput["method"];

      if (!cachedRawText && resume.fileHash) {
        const sameHashResumes = await this.resumeModel
          .find({
            userId: uid,
            fileHash: resume.fileHash,
            _id: { $ne: resume._id },
          })
          .select("_id")
          .limit(5);
        if (sameHashResumes.length > 0) {
          const cachedExt = await this.extractionModel
            .findOne({
              resumeId: { $in: sameHashResumes.map((r) => r._id) },
            })
            .sort({ createdAt: -1 });
          if (cachedExt?.rawText) {
            cachedRawText = cachedExt.rawText;
            cachedMethod = (cachedExt.extractionMethod ||
              "PDF_TEXT") as ExtractionOutput["method"];
          }
        }
      }

      if (cachedRawText) {
        extracted = {
          rawText: cachedRawText,
          cleanedText: cleanInstructionalContent(cachedRawText),
          method: cachedMethod,
          isScannedFallback: cachedMethod === "OCR_TESSERACT",
          pageCount: 1,
          ats: evaluateAtsCompatibility(cachedRawText, cachedMethod),
        };
      } else {
        let buffer: Buffer;
        try {
          buffer = await readPrivateFile("resumes", resume.storedName);
        } catch {
          if (!resume.fileData) {
            throw new Error("Uploaded resume file could not be located.");
          }
          buffer = Buffer.isBuffer(resume.fileData)
            ? resume.fileData
            : Buffer.from(resume.fileData);
        }
        const kind = detectMagicBytes(buffer);
        if (kind === "UNKNOWN" || kind === "WEBP") {
          throw new Error("Unsupported or corrupted resume file format.");
        }

        if (kind === "PNG" || kind === "JPEG") {
          resume.status = "OCR_PROCESSING";
          await resume.save();
        }

        extracted = await extractResumeText(buffer, kind);
      }

      resume.status = "NLP_PROCESSING";
      await resume.save();

      const structuredResult = await extractStructuredPortfolioWithAI(
        extracted.rawText
      );

      const extractionRecord = await this.extractionModel.create({
        resumeId: resume._id,
        extractionMethod: extracted.method,
        rawText: extracted.rawText,
        cleanedText: structuredResult.cleanedText,
        structuredJson: JSON.stringify(structuredResult.data),
        uncertainFields: JSON.stringify(structuredResult.uncertainFields),
        sourceReferences: JSON.stringify(structuredResult.sourceReferences),
        extractionConfidence: JSON.stringify(
          structuredResult.data.extractionConfidence
        ),
        extractionValidationScore:
          structuredResult.data.extractionValidation?.score ?? null,
        extractionValidationFeedback: JSON.stringify(
          structuredResult.data.extractionValidation || {}
        ),
        atsScore: extracted.ats.score,
        atsFeedback: JSON.stringify(extracted.ats),
      });

      await this.aiLogModel.create({
        userId: uid,
        resumeId: resume._id.toString(),
        operation: "EXTRACT",
        provider: structuredResult.provider,
        model: structuredResult.model,
        status: "SUCCESS",
        durationMs: Date.now() - startedAt,
      });

      resume.status = "COMPLETED";
      await resume.save();

      if (options.comparePortfolioId) {
        if (!Types.ObjectId.isValid(options.comparePortfolioId)) {
          throw new NotFoundException({
            error: "Target portfolio not found for comparison.",
          });
        }
        const existingPortfolio = await this.portfolioModel.findOne({
          _id: new Types.ObjectId(options.comparePortfolioId),
          userId: uid,
        });
        if (!existingPortfolio) {
          throw new NotFoundException({
            error: "Target portfolio not found for comparison.",
          });
        }
        const currentData = PortfolioDataSchema.parse(
          JSON.parse(existingPortfolio.contentJson)
        );
        const diffProposals = compareResumeData(
          currentData,
          structuredResult.data
        );

        return {
          mode: "COMPARE",
          resume: resume.toJSON(),
          extraction: extractionRecord.toJSON(),
          extractedData: structuredResult.data,
          ats: extracted.ats,
          diffProposals,
        };
      }

      const aligned = alignResumeToTemplate(structuredResult.data, templateId);
      const portfolioTitle = structuredResult.data.personal.name
        ? `${structuredResult.data.personal.name}${
            structuredResult.data.personal.title
              ? ` — ${structuredResult.data.personal.title}`
              : ""
          }`
        : `Portfolio from ${resume.originalName}`;

      const slug = await this.portfoliosService.generateUniqueSlug(
        structuredResult.data.personal.name || user.name || "portfolio"
      );
      const completeness = calculateCompleteness(structuredResult.data).score;

      const portfolio = await this.portfolioModel.create({
        userId: uid,
        resumeId: resume._id,
        templateId: aligned.templateId,
        title: portfolioTitle,
        slug,
        status: "DRAFT",
        isPublic: false,
        approvalGiven: false,
        creationMethod: "RESUME_UPLOAD",
        contentJson: JSON.stringify(structuredResult.data),
        aiSuggestedJson: JSON.stringify(structuredResult.data),
        settingsJson: JSON.stringify(aligned.settings),
        completeness,
      });

      await this.versionModel.create({
        portfolioId: portfolio._id,
        versionNum: 1,
        label: "Initial OCR + NLP Extraction",
        contentJson: portfolio.contentJson,
        settingsJson: portfolio.settingsJson,
        templateId: portfolio.templateId,
      });

      return {
        mode: "CREATE",
        resume: resume.toJSON(),
        extraction: extractionRecord.toJSON(),
        ats: extracted.ats,
        recommendedTemplateId: aligned.recommendedTemplateId,
        portfolio: portfolio.toJSON(),
      };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Resume processing failed.";
      this.logger.error(
        `Resume processing failed for resumeId=${resumeId}: ${message}`,
        err instanceof Error ? err.stack : undefined
      );
      resume.status = "FAILED";
      resume.errorMessage = message;
      await resume.save();

      await this.aiLogModel.create({
        userId: uid,
        resumeId: resume._id.toString(),
        operation: "EXTRACT",
        provider: "NLP_LOCAL",
        model: "error",
        status: "FAILED",
        durationMs: Date.now() - startedAt,
      });

      throw new UnprocessableEntityException({ error: message });
    }
  }

  async getOne(userId: string, resumeId: string): Promise<Record<string, unknown>> {
    if (!Types.ObjectId.isValid(resumeId)) {
      throw new NotFoundException({ error: "Resume not found" });
    }
    const resume = await this.resumeModel.findOne({
      _id: new Types.ObjectId(resumeId),
      userId: new Types.ObjectId(userId),
    });
    if (!resume) {
      throw new NotFoundException({ error: "Resume not found" });
    }
    const [extractions, portfolios] = await Promise.all([
      this.extractionModel.find({ resumeId: resume._id }).sort({ createdAt: -1 }),
      this.portfolioModel
        .find({ resumeId: resume._id })
        .select("title slug status"),
    ]);
    return {
      resume: {
        ...resume.toJSON(),
        extractions: extractions.map((e) => e.toJSON()),
        portfolios: portfolios.map((p) => p.toJSON()),
      },
    };
  }

  async getStatus(userId: string, resumeId: string) {
    if (!Types.ObjectId.isValid(resumeId)) {
      throw new NotFoundException({ error: "Resume not found" });
    }
    const resume = await this.resumeModel
      .findOne({
        _id: new Types.ObjectId(resumeId),
        userId: new Types.ObjectId(userId),
      })
      .select("status errorMessage updatedAt");
    if (!resume) {
      throw new NotFoundException({ error: "Resume not found" });
    }
    return { resume: resume.toJSON() };
  }

  async delete(userId: string, resumeId: string) {
    if (!Types.ObjectId.isValid(resumeId)) {
      throw new NotFoundException({ error: "Resume not found" });
    }
    const resume = await this.resumeModel.findOne({
      _id: new Types.ObjectId(resumeId),
      userId: new Types.ObjectId(userId),
    });
    if (!resume) {
      throw new NotFoundException({ error: "Resume not found" });
    }
    await deletePrivateFile(resume.storagePath);
    await Promise.all([
      this.extractionModel.deleteMany({ resumeId: resume._id }),
      this.resumeModel.deleteOne({ _id: resume._id }),
    ]);
    return { deleted: true };
  }
}
