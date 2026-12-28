import { ImageResponse } from "next/og";
import {
  PortfolioDataSchema,
  PortfolioSettingsSchema,
} from "@/lib/portfolio-schema";
import { fetchPublicPortfolio, truncateSeoText } from "@/lib/public-portfolio";

export const alt = "Portfolia AI Public Portfolio Preview";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

function resolveSafeAccent(color?: string): string {
  if (color && /^#[0-9a-fA-F]{3,8}$/.test(color.trim())) {
    return color.trim();
  }
  return "#4f46e5";
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const portfolio = await fetchPublicPortfolio(slug);

  const parsedData = portfolio
    ? PortfolioDataSchema.safeParse(portfolio.content)
    : null;
  const parsedSettings = portfolio
    ? PortfolioSettingsSchema.safeParse(portfolio.settings)
    : null;

  const data = parsedData?.success ? parsedData.data : null;
  const accent = resolveSafeAccent(
    parsedSettings?.success ? parsedSettings.data.accentColor : undefined
  );

  const name =
    data?.personal.name?.trim() || portfolio?.title?.trim() || "Portfolia AI";
  const role =
    data?.personal.title?.trim() ||
    (portfolio ? "Interactive Portfolio" : "Portfolio Not Found");
  const location =
    data?.personal.location?.trim() ||
    [data?.personal.city, data?.personal.country].filter(Boolean).join(", ");

  const rawSummary =
    portfolio?.seoDescription?.trim() ||
    data?.summary?.trim() ||
    "Explore projects, work experience, and verified skills.";
  const summary = truncateSeoText(rawSummary, 165);

  const skills = (data?.skills || [])
    .map((s) => s.name.trim())
    .filter(Boolean)
    .slice(0, 5);

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #0f172a 100%)",
          color: "#f8fafc",
          padding: "56px 64px",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "10px 18px",
              borderRadius: "9999px",
              background: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              fontSize: "20px",
              fontWeight: 600,
              color: "#e2e8f0",
            }}
          >
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "9999px",
                background: accent,
              }}
            />
            <span>Portfolia AI</span>
          </div>

          {location ? (
            <div
              style={{
                display: "flex",
                fontSize: "20px",
                color: "#94a3b8",
              }}
            >
              {location}
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "24px",
            }}
          >
            <div
              style={{
                width: "84px",
                height: "84px",
                borderRadius: "24px",
                background: accent,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "34px",
                fontWeight: 700,
                color: "#ffffff",
                flexShrink: 0,
              }}
            >
              {initials || "P"}
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              <div
                style={{
                  fontSize: "52px",
                  fontWeight: 800,
                  letterSpacing: "-0.02em",
                  color: "#ffffff",
                  lineHeight: 1.1,
                }}
              >
                {name}
              </div>
              <div
                style={{
                  fontSize: "28px",
                  fontWeight: 600,
                  color: "#c7d2fe",
                }}
              >
                {role}
              </div>
            </div>
          </div>

          <div
            style={{
              fontSize: "23px",
              lineHeight: 1.45,
              color: "#cbd5e1",
              maxWidth: "980px",
            }}
          >
            {summary}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            {skills.map((skill) => (
              <div
                key={skill}
                style={{
                  display: "flex",
                  padding: "8px 18px",
                  borderRadius: "9999px",
                  background: "rgba(255, 255, 255, 0.1)",
                  border: "1px solid rgba(255, 255, 255, 0.16)",
                  fontSize: "19px",
                  color: "#e2e8f0",
                  fontWeight: 500,
                }}
              >
                {skill}
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "19px",
              color: "#94a3b8",
            }}
          >
            {`/p/${slug}`}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
