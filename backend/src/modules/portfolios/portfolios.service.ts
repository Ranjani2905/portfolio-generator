import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Portfolio, PortfolioDocument } from "@/schemas/portfolio.schema";
import {
  PortfolioVersion,
  PortfolioVersionDocument,
} from "@/schemas/portfolio-version.schema";
import {
  PortfolioAsset,
  PortfolioAssetDocument,
} from "@/schemas/portfolio-asset.schema";
import {
  PortfolioAnalytics,
  PortfolioAnalyticsDocument,
} from "@/schemas/portfolio-analytics.schema";
import { Resume, ResumeDocument } from "@/schemas/resume.schema";
import {
  ResumeExtraction,
  ResumeExtractionDocument,
} from "@/schemas/resume-extraction.schema";
import {
  calculateCompleteness,
  createEmptyPortfolioData,
  PortfolioData,
  PortfolioDataSchema,
  PortfolioSettings,
  PortfolioSettingsSchema,
} from "@/common/portfolio-schema";
import { TEMPLATES_CATALOG } from "@/common/templates-catalog";
import { slugify } from "@/common/auth-helpers";
import { savePrivateFile, validateImageFile } from "@/common/storage";

@Injectable()
export class PortfoliosService {
  constructor(
    @InjectModel(Portfolio.name)
    private portfolioModel: Model<PortfolioDocument>,
    @InjectModel(PortfolioVersion.name)
    private versionModel: Model<PortfolioVersionDocument>,
    @InjectModel(PortfolioAsset.name)
    private assetModel: Model<PortfolioAssetDocument>,
    @InjectModel(PortfolioAnalytics.name)
    private analyticsModel: Model<PortfolioAnalyticsDocument>,
    @InjectModel(Resume.name) private resumeModel: Model<ResumeDocument>,
    @InjectModel(ResumeExtraction.name)
    private extractionModel: Model<ResumeExtractionDocument>
  ) {}

  async generateUniqueSlug(baseName: string): Promise<string> {
    const base = slugify(baseName) || "portfolio";
    let candidate = base;
    let counter = 1;
    while (true) {
      const existing = await this.portfolioModel
        .findOne({ slug: candidate })
        .select("_id");
      if (!existing) return candidate;
      counter += 1;
      candidate = `${base}-${counter}`;
    }
  }

  async listByUser(userId: string): Promise<Record<string, unknown>> {
    const uid = new Types.ObjectId(userId);
    const docs = await this.portfolioModel
      .find({ userId: uid })
      .sort({ updatedAt: -1 });

    const portfolios = await Promise.all(
      docs.map(async (doc) => {
        const tpl = TEMPLATES_CATALOG.find((t) => t.id === doc.templateId);
        const resume = doc.resumeId
          ? await this.resumeModel
              .findById(doc.resumeId)
              .select("originalName status")
          : null;
        const [analyticsCount, versionsCount] = await Promise.all([
          this.analyticsModel.countDocuments({ portfolioId: doc._id }),
          this.versionModel.countDocuments({ portfolioId: doc._id }),
        ]);

        return {
          ...doc.toJSON(),
          template: tpl
            ? { id: tpl.id, name: tpl.name, slug: tpl.slug }
            : { id: doc.templateId, name: doc.templateId, slug: doc.templateId },
          resume: resume
            ? {
                id: resume._id.toString(),
                originalName: resume.originalName,
                status: resume.status,
              }
            : null,
          _count: { analytics: analyticsCount, versions: versionsCount },
        };
      })
    );

    return { portfolios };
  }

  async create(
    user: { id: string; name: string; email: string },
    input: {
      title?: string;
      templateId: string;
      creationMethod: "RESUME_UPLOAD" | "MANUAL" | "AI_ASSISTANT";
      targetRole?: string;
      content?: PortfolioData;
    }
  ) {
    const tpl =
      TEMPLATES_CATALOG.find((t) => t.id === input.templateId) ||
      TEMPLATES_CATALOG[0];
    const content =
      input.content || createEmptyPortfolioData(user.name, user.email);
    const title =
      input.title ||
      (content.personal.name
        ? `${content.personal.name}'s Portfolio`
        : `${user.name}'s Portfolio`);
    const slug = await this.generateUniqueSlug(content.personal.name || title);
    const completeness = calculateCompleteness(content).score;
    const settings = PortfolioSettingsSchema.parse(tpl.defaultConfig);

    const portfolio = await this.portfolioModel.create({
      userId: new Types.ObjectId(user.id),
      templateId: tpl.id,
      title,
      slug,
      status: "DRAFT",
      isPublic: false,
      approvalGiven: false,
      creationMethod: input.creationMethod,
      targetRole: input.targetRole ?? null,
      contentJson: JSON.stringify(content),
      settingsJson: JSON.stringify(settings),
      completeness,
    });

    await this.versionModel.create({
      portfolioId: portfolio._id,
      versionNum: 1,
      label: `Created via ${input.creationMethod}`,
      contentJson: portfolio.contentJson,
      settingsJson: portfolio.settingsJson,
      templateId: portfolio.templateId,
    });

    return { portfolio: portfolio.toJSON() };
  }

  async getOne(userId: string, portfolioId: string): Promise<Record<string, unknown>> {
    if (!Types.ObjectId.isValid(portfolioId)) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    const portfolio = await this.portfolioModel.findOne({
      _id: new Types.ObjectId(portfolioId),
      userId: new Types.ObjectId(userId),
    });
    if (!portfolio) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }

    const tpl = TEMPLATES_CATALOG.find((t) => t.id === portfolio.templateId);
    let resumeObj: Record<string, unknown> | null = null;
    if (portfolio.resumeId) {
      const resumeDoc = await this.resumeModel.findById(portfolio.resumeId);
      if (resumeDoc) {
        const extractions = await this.extractionModel
          .find({ resumeId: resumeDoc._id })
          .sort({ createdAt: -1 })
          .limit(1);
        resumeObj = {
          ...resumeDoc.toJSON(),
          extractions: extractions.map((e) => e.toJSON()),
        };
      }
    }

    const versions = await this.versionModel
      .find({ portfolioId: portfolio._id })
      .sort({ versionNum: -1 })
      .limit(15);

    return {
      portfolio: {
        ...portfolio.toJSON(),
        template: tpl || null,
        resume: resumeObj,
        versions: versions.map((v) => v.toJSON()),
      },
    };
  }

  async update(
    userId: string,
    portfolioId: string,
    input: {
      title?: string;
      slug?: string;
      templateId?: string;
      targetRole?: string | null;
      approvalGiven?: boolean;
      seoTitle?: string | null;
      seoDescription?: string | null;
      showResumeDl?: boolean;
      enableChatbot?: boolean;
      content?: PortfolioData;
      settings?: PortfolioSettings;
      saveVersionLabel?: string;
      restoreVersionId?: string;
    }
  ) {
    if (!Types.ObjectId.isValid(portfolioId)) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    const existing = await this.portfolioModel.findOne({
      _id: new Types.ObjectId(portfolioId),
      userId: new Types.ObjectId(userId),
    });
    if (!existing) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }

    if (input.restoreVersionId) {
      if (!Types.ObjectId.isValid(input.restoreVersionId)) {
        throw new NotFoundException({ error: "Version not found" });
      }
      const version = await this.versionModel.findOne({
        _id: new Types.ObjectId(input.restoreVersionId),
        portfolioId: existing._id,
      });
      if (!version) {
        throw new NotFoundException({ error: "Version not found" });
      }
      const restoredContent = PortfolioDataSchema.parse(
        JSON.parse(version.contentJson)
      );
      existing.contentJson = version.contentJson;
      existing.settingsJson = version.settingsJson;
      existing.templateId = version.templateId;
      existing.completeness = calculateCompleteness(restoredContent).score;
      await existing.save();

      return {
        portfolio: existing.toJSON(),
        restoredFrom: version.versionNum,
      };
    }

    let nextSlug = existing.slug;
    if (input.slug && input.slug !== existing.slug) {
      const clean = slugify(input.slug);
      if (!clean) {
        throw new BadRequestException({ error: "Invalid URL slug." });
      }
      const taken = await this.portfolioModel.findOne({
        slug: clean,
        _id: { $ne: existing._id },
      });
      if (taken) {
        throw new ConflictException({
          error: "This portfolio URL slug is already taken.",
        });
      }
      nextSlug = clean;
    }

    const nextContent =
      input.content ||
      PortfolioDataSchema.parse(JSON.parse(existing.contentJson));
    const nextSettings =
      input.settings ||
      PortfolioSettingsSchema.parse(JSON.parse(existing.settingsJson));
    const completeness = calculateCompleteness(nextContent).score;

    existing.title = input.title ?? existing.title;
    existing.slug = nextSlug;
    existing.templateId = input.templateId ?? existing.templateId;
    if (input.targetRole !== undefined) existing.targetRole = input.targetRole;
    if (input.approvalGiven !== undefined)
      existing.approvalGiven = input.approvalGiven;
    if (input.seoTitle !== undefined) existing.seoTitle = input.seoTitle;
    if (input.seoDescription !== undefined)
      existing.seoDescription = input.seoDescription;
    if (input.showResumeDl !== undefined)
      existing.showResumeDl = input.showResumeDl;
    if (input.enableChatbot !== undefined)
      existing.enableChatbot = input.enableChatbot;
    existing.contentJson = JSON.stringify(nextContent);
    existing.settingsJson = JSON.stringify(nextSettings);
    existing.completeness = completeness;
    await existing.save();

    if (input.saveVersionLabel) {
      const latestVersion = await this.versionModel
        .findOne({ portfolioId: existing._id })
        .sort({ versionNum: -1 });
      await this.versionModel.create({
        portfolioId: existing._id,
        versionNum: (latestVersion?.versionNum ?? 0) + 1,
        label: input.saveVersionLabel,
        contentJson: existing.contentJson,
        settingsJson: existing.settingsJson,
        templateId: existing.templateId,
      });
    }

    return { portfolio: existing.toJSON() };
  }

  async delete(userId: string, portfolioId: string) {
    if (!Types.ObjectId.isValid(portfolioId)) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    const existing = await this.portfolioModel.findOne({
      _id: new Types.ObjectId(portfolioId),
      userId: new Types.ObjectId(userId),
    });
    if (!existing) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    await Promise.all([
      this.versionModel.deleteMany({ portfolioId: existing._id }),
      this.analyticsModel.deleteMany({ portfolioId: existing._id }),
      this.portfolioModel.deleteOne({ _id: existing._id }),
    ]);
    return { deleted: true };
  }

  async publish(
    userId: string,
    portfolioId: string,
    input: {
      slug?: string;
      isPublic: boolean;
      approvalGiven: boolean;
      seoTitle?: string;
      seoDescription?: string;
      showResumeDl?: boolean;
      enableChatbot?: boolean;
    }
  ) {
    if (!Types.ObjectId.isValid(portfolioId)) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    const portfolio = await this.portfolioModel.findOne({
      _id: new Types.ObjectId(portfolioId),
      userId: new Types.ObjectId(userId),
    });
    if (!portfolio) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    if (!input.approvalGiven && !portfolio.approvalGiven) {
      throw new BadRequestException({
        error:
          "Please confirm you have reviewed and approved the portfolio content before publishing.",
      });
    }

    let nextSlug = portfolio.slug;
    if (input.slug) {
      const clean = slugify(input.slug);
      if (!clean) {
        throw new BadRequestException({ error: "Invalid URL slug." });
      }
      const conflict = await this.portfolioModel.findOne({
        slug: clean,
        _id: { $ne: portfolio._id },
      });
      if (conflict) {
        throw new ConflictException({
          error: "That URL slug is already in use. Please choose another.",
        });
      }
      nextSlug = clean;
    }

    portfolio.slug = nextSlug;
    portfolio.status = "PUBLISHED";
    portfolio.isPublic = input.isPublic;
    portfolio.approvalGiven = true;
    portfolio.seoTitle = input.seoTitle ?? portfolio.seoTitle;
    portfolio.seoDescription =
      input.seoDescription ?? portfolio.seoDescription;
    portfolio.showResumeDl = input.showResumeDl ?? portfolio.showResumeDl;
    portfolio.enableChatbot = input.enableChatbot ?? portfolio.enableChatbot;
    portfolio.publishedAt = portfolio.publishedAt ?? new Date();
    await portfolio.save();

    return { portfolio: portfolio.toJSON() };
  }

  async unpublish(userId: string, portfolioId: string) {
    if (!Types.ObjectId.isValid(portfolioId)) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    const portfolio = await this.portfolioModel.findOne({
      _id: new Types.ObjectId(portfolioId),
      userId: new Types.ObjectId(userId),
    });
    if (!portfolio) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    portfolio.status = "DRAFT";
    portfolio.isPublic = false;
    await portfolio.save();
    return { portfolio: portfolio.toJSON() };
  }

  async duplicate(userId: string, portfolioId: string) {
    if (!Types.ObjectId.isValid(portfolioId)) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    const original = await this.portfolioModel.findOne({
      _id: new Types.ObjectId(portfolioId),
      userId: new Types.ObjectId(userId),
    });
    if (!original) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    const slug = await this.generateUniqueSlug(`${original.slug}-copy`);
    const duplicate = await this.portfolioModel.create({
      userId: original.userId,
      resumeId: original.resumeId,
      templateId: original.templateId,
      title: `${original.title} (Copy)`,
      slug,
      status: "DRAFT",
      isPublic: false,
      approvalGiven: original.approvalGiven,
      creationMethod: original.creationMethod,
      targetRole: original.targetRole,
      contentJson: original.contentJson,
      settingsJson: original.settingsJson,
      seoTitle: original.seoTitle,
      seoDescription: original.seoDescription,
      showResumeDl: original.showResumeDl,
      enableChatbot: original.enableChatbot,
      completeness: original.completeness,
    });

    return { portfolio: duplicate.toJSON() };
  }

  async switchTemplate(
    userId: string,
    portfolioId: string,
    templateId: string,
    applyTemplateDefaults: boolean
  ) {
    if (!Types.ObjectId.isValid(portfolioId)) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    const portfolio = await this.portfolioModel.findOne({
      _id: new Types.ObjectId(portfolioId),
      userId: new Types.ObjectId(userId),
    });
    if (!portfolio) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === templateId);
    if (!tpl) {
      throw new NotFoundException({ error: "Template not found" });
    }

    const currentSettings = PortfolioSettingsSchema.parse(
      JSON.parse(portfolio.settingsJson)
    );
    const nextSettings = applyTemplateDefaults
      ? tpl.defaultConfig
      : {
          ...currentSettings,
          accentColor: tpl.defaultConfig.accentColor,
          fontFamily: tpl.defaultConfig.fontFamily,
          backgroundStyle: tpl.defaultConfig.backgroundStyle,
        };

    portfolio.templateId = tpl.id;
    portfolio.settingsJson = JSON.stringify(nextSettings);
    await portfolio.save();

    return { portfolio: portfolio.toJSON() };
  }

  async uploadAsset(
    userId: string,
    portfolioId: string,
    file: Express.Multer.File | undefined,
    kind: string
  ) {
    if (!Types.ObjectId.isValid(portfolioId)) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    const portfolio = await this.portfolioModel.findOne({
      _id: new Types.ObjectId(portfolioId),
      userId: new Types.ObjectId(userId),
    });
    if (!portfolio) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    if (!file) {
      throw new BadRequestException({ error: "Image file is required." });
    }

    const validation = validateImageFile(
      file.originalname,
      file.mimetype,
      file.buffer
    );
    if (!validation.valid) {
      throw new BadRequestException({ error: validation.error });
    }

    const saved = await savePrivateFile("assets", validation.ext, file.buffer);
    const asset = await this.assetModel.create({
      userId: new Types.ObjectId(userId),
      portfolioId: portfolio._id,
      kind,
      originalName: file.originalname,
      storedName: saved.storedName,
      mimeType: file.mimetype || "image/png",
      fileSize: file.buffer.length,
      fileData: file.buffer,
    });

    const assetId = asset._id.toString();
    return {
      asset: asset.toJSON(),
      url: `/api/assets/${assetId}`,
    };
  }

  async getAnalytics(userId: string, portfolioId: string) {
    if (!Types.ObjectId.isValid(portfolioId)) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }
    const portfolio = await this.portfolioModel
      .findOne({
        _id: new Types.ObjectId(portfolioId),
        userId: new Types.ObjectId(userId),
      })
      .select("title slug status");
    if (!portfolio) {
      throw new NotFoundException({ error: "Portfolio not found" });
    }

    const events = await this.analyticsModel
      .find({ portfolioId: portfolio._id })
      .sort({ createdAt: 1 });

    const totalViews = events.filter((e) => e.eventType === "PAGE_VIEW").length;
    const uniqueVisitors = new Set(
      events
        .filter((e) => e.eventType === "PAGE_VIEW" && e.visitorHash)
        .map((e) => e.visitorHash)
    ).size;
    const contactClicks = events.filter(
      (e) => e.eventType === "CONTACT_CLICK"
    ).length;
    const resumeDownloads = events.filter(
      (e) => e.eventType === "RESUME_DOWNLOAD"
    ).length;

    const projectMap = new Map<string, number>();
    const referrerMap = new Map<string, number>();
    const dailyMap = new Map<
      string,
      { date: string; views: number; clicks: number }
    >();

    for (const ev of events) {
      const day = (ev.createdAt || new Date()).toISOString().slice(0, 10);
      const entry = dailyMap.get(day) || { date: day, views: 0, clicks: 0 };
      if (ev.eventType === "PAGE_VIEW") entry.views += 1;
      else entry.clicks += 1;
      dailyMap.set(day, entry);

      if (ev.eventType === "PROJECT_CLICK" && ev.targetItem) {
        projectMap.set(ev.targetItem, (projectMap.get(ev.targetItem) || 0) + 1);
      }
      if (ev.eventType === "PAGE_VIEW") {
        const ref = ev.referrer || "Direct";
        referrerMap.set(ref, (referrerMap.get(ref) || 0) + 1);
      }
    }

    const topProjects = Array.from(projectMap.entries())
      .map(([name, clicks]) => ({ name, clicks }))
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 6);

    const referrers = Array.from(referrerMap.entries())
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return {
      portfolio: portfolio.toJSON(),
      summary: {
        totalViews,
        uniqueVisitors,
        contactClicks,
        resumeDownloads,
      },
      dailyTrend: Array.from(dailyMap.values()),
      topProjects,
      referrers,
    };
  }
}
