import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Template, TemplateDocument } from "@/schemas/template.schema";
import { User, UserDocument } from "@/schemas/user.schema";
import { Portfolio, PortfolioDocument } from "@/schemas/portfolio.schema";
import {
  PortfolioVersion,
  PortfolioVersionDocument,
} from "@/schemas/portfolio-version.schema";
import {
  SAMPLE_PORTFOLIO_DATA,
  TEMPLATES_CATALOG,
} from "@/common/templates-catalog";
import { calculateCompleteness } from "@/common/portfolio-schema";
import { hashPassword } from "@/common/auth-helpers";

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectModel(Template.name) private templateModel: Model<TemplateDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Portfolio.name)
    private portfolioModel: Model<PortfolioDocument>,
    @InjectModel(PortfolioVersion.name)
    private versionModel: Model<PortfolioVersionDocument>
  ) {}

  async onModuleInit() {
    if (process.env.SKIP_AUTO_SEED === "true") return;
    try {
      const [templateCount, demoPortfolio] = await Promise.all([
        this.templateModel.countDocuments(),
        this.portfolioModel.findOne({ slug: "aarav-mehta" }).select("_id"),
      ]);
      if (templateCount >= TEMPLATES_CATALOG.length && demoPortfolio) {
        return;
      }
      await this.seedDatabase();
    } catch (err) {
      this.logger.warn(
        `Auto-seed skipped: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  }

  async seedDatabase() {
    for (let i = 0; i < TEMPLATES_CATALOG.length; i++) {
      const tpl = TEMPLATES_CATALOG[i];
      await this.templateModel.updateOne(
        { templateId: tpl.id },
        {
          $set: {
            templateId: tpl.id,
            name: tpl.name,
            slug: tpl.slug,
            description: tpl.description,
            designDir: tpl.designDir,
            categories: JSON.stringify(tpl.categories),
            defaultConfig: JSON.stringify(tpl.defaultConfig),
            sortOrder: i + 1,
          },
        },
        { upsert: true }
      );
    }

    const demoEmail = "demo@portfolia.ai";
    let user = await this.userModel.findOne({ email: demoEmail });
    if (!user) {
      const passwordHash = await hashPassword("Demo@12345");
      user = await this.userModel.create({
        email: demoEmail,
        name: "Aarav Mehta",
        passwordHash,
      });
    }

    const existingDemoPortfolio = await this.portfolioModel.findOne({
      slug: "aarav-mehta",
    });
    if (!existingDemoPortfolio) {
      const completeness = calculateCompleteness(SAMPLE_PORTFOLIO_DATA).score;
      const defaultTpl = TEMPLATES_CATALOG[5]; // Modern Gradient

      const portfolio = await this.portfolioModel.create({
        userId: user._id,
        templateId: defaultTpl.id,
        title: "Aarav Mehta — Senior Full-Stack Engineer",
        slug: "aarav-mehta",
        status: "PUBLISHED",
        isPublic: true,
        approvalGiven: true,
        creationMethod: "RESUME_UPLOAD",
        targetRole: "Full-Stack Developer",
        contentJson: JSON.stringify(SAMPLE_PORTFOLIO_DATA),
        settingsJson: JSON.stringify(defaultTpl.defaultConfig),
        seoTitle: "Aarav Mehta | Senior Full-Stack Engineer",
        seoDescription: SAMPLE_PORTFOLIO_DATA.summary,
        showResumeDl: true,
        enableChatbot: true,
        completeness,
        publishedAt: new Date(),
      });

      await this.versionModel.create({
        portfolioId: portfolio._id,
        versionNum: 1,
        label: "Initial Demo Portfolio",
        contentJson: portfolio.contentJson,
        settingsJson: portfolio.settingsJson,
        templateId: portfolio.templateId,
      });
    }

    this.logger.log("MongoDB templates & demo portfolio seeded.");
  }
}
