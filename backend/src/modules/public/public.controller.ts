import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import crypto from "crypto";
import type { Request } from "express";
import { z } from "zod";
import { Portfolio, PortfolioDocument } from "@/schemas/portfolio.schema";
import {
  PortfolioAnalytics,
  PortfolioAnalyticsDocument,
} from "@/schemas/portfolio-analytics.schema";
import {
  PortfolioDataSchema,
  PortfolioSettingsSchema,
  sanitizeForPublicPortfolio,
} from "@/common/portfolio-schema";
import { answerPublicPortfolioQuestion } from "@/common/ai-service";
import { slugify } from "@/common/auth-helpers";

const EventSchema = z.object({
  eventType: z.enum([
    "PAGE_VIEW",
    "PROJECT_CLICK",
    "RESUME_DOWNLOAD",
    "CONTACT_CLICK",
    "CHATBOT_QUERY",
  ]),
  targetItem: z.string().max(120).optional(),
  referrer: z.string().max(160).optional(),
});

const ChatSchema = z.object({
  question: z.string().trim().min(2).max(400),
});

@Controller("public/portfolios")
export class PublicController {
  constructor(
    @InjectModel(Portfolio.name)
    private portfolioModel: Model<PortfolioDocument>,
    @InjectModel(PortfolioAnalytics.name)
    private analyticsModel: Model<PortfolioAnalyticsDocument>
  ) {}

  @Get("check-slug")
  async checkSlug(
    @Query("slug") rawSlug = "",
    @Query("excludeId") excludeId?: string
  ) {
    const cleanSlug = slugify(rawSlug);
    if (!cleanSlug || cleanSlug.length < 2) {
      return { available: false, cleanSlug, reason: "Too short" };
    }

    const filter: Record<string, unknown> = { slug: cleanSlug };
    if (excludeId && Types.ObjectId.isValid(excludeId)) {
      filter._id = { $ne: new Types.ObjectId(excludeId) };
    }

    const existing = await this.portfolioModel.findOne(filter).select("_id");
    return {
      available: !existing,
      cleanSlug,
    };
  }

  @Get(":slug")
  async getPublicPortfolio(@Param("slug") slug: string) {
    const portfolio = await this.portfolioModel.findOne({ slug });
    if (!portfolio || portfolio.status !== "PUBLISHED" || !portfolio.isPublic) {
      throw new NotFoundException({ error: "Portfolio not found or private" });
    }

    const parsedContent = PortfolioDataSchema.parse(
      JSON.parse(portfolio.contentJson)
    );
    const publicContent = sanitizeForPublicPortfolio(parsedContent);
    const settings = PortfolioSettingsSchema.parse(
      JSON.parse(portfolio.settingsJson)
    );

    return {
      portfolio: {
        id: portfolio._id.toString(),
        slug: portfolio.slug,
        title: portfolio.title,
        templateId: portfolio.templateId,
        seoTitle: portfolio.seoTitle,
        seoDescription: portfolio.seoDescription,
        showResumeDl: portfolio.showResumeDl,
        enableChatbot: portfolio.enableChatbot,
        publishedAt: portfolio.publishedAt,
        content: publicContent,
        settings,
      },
    };
  }

  @Post(":slug/events")
  @HttpCode(200)
  async trackEvent(
    @Param("slug") slug: string,
    @Body() body: unknown,
    @Req() req: Request
  ) {
    const portfolio = await this.portfolioModel
      .findOne({ slug })
      .select("status isPublic");
    if (!portfolio || portfolio.status !== "PUBLISHED" || !portfolio.isPublic) {
      throw new NotFoundException({ ok: false });
    }

    const parsed = EventSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({ error: "Invalid event" });
    }

    const day = new Date().toISOString().slice(0, 10);
    const ua = req.headers["user-agent"] || "unknown";
    const forwarded = String(req.headers["x-forwarded-for"] || "local");
    const visitorHash = crypto
      .createHash("sha256")
      .update(`${day}:${forwarded}:${ua}:${portfolio._id.toString()}`)
      .digest("hex")
      .slice(0, 16);

    let cleanReferrer = "Direct";
    if (parsed.data.referrer) {
      try {
        cleanReferrer = new URL(parsed.data.referrer).hostname || "Direct";
      } catch {
        cleanReferrer = parsed.data.referrer.slice(0, 60);
      }
    }

    await this.analyticsModel.create({
      portfolioId: portfolio._id,
      eventType: parsed.data.eventType,
      targetItem: parsed.data.targetItem ?? null,
      referrer: cleanReferrer,
      visitorHash,
    });

    return { ok: true };
  }

  @Post(":slug/chatbot")
  @HttpCode(200)
  async chatbot(@Param("slug") slug: string, @Body() body: unknown) {
    const portfolio = await this.portfolioModel.findOne({ slug });
    if (
      !portfolio ||
      portfolio.status !== "PUBLISHED" ||
      !portfolio.isPublic ||
      !portfolio.enableChatbot
    ) {
      throw new NotFoundException({
        error: "Portfolio assistant is unavailable.",
      });
    }

    const parsed = ChatSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({ error: "Please enter a valid question." });
    }

    const full = PortfolioDataSchema.parse(JSON.parse(portfolio.contentJson));
    const settings = PortfolioSettingsSchema.parse(
      JSON.parse(portfolio.settingsJson)
    );
    const publicData = sanitizeForPublicPortfolio(full);

    if (settings.hiddenSections.includes("summary")) publicData.summary = "";
    if (settings.hiddenSections.includes("skills")) publicData.skills = [];
    if (settings.hiddenSections.includes("experience"))
      publicData.experience = [];
    if (settings.hiddenSections.includes("projects")) publicData.projects = [];
    if (settings.hiddenSections.includes("education"))
      publicData.education = [];
    if (settings.hiddenSections.includes("certifications"))
      publicData.certifications = [];
    if (settings.hiddenSections.includes("achievements"))
      publicData.achievements = [];

    const answer = await answerPublicPortfolioQuestion(
      publicData,
      parsed.data.question
    );

    await this.analyticsModel.create({
      portfolioId: portfolio._id,
      eventType: "CHATBOT_QUERY",
      targetItem: parsed.data.question.slice(0, 80),
    });

    return { answer };
  }
}
