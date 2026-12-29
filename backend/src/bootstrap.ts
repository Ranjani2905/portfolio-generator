import type { INestApplication } from "@nestjs/common";
import cookieParser from "cookie-parser";

export function configureApp(app: INestApplication): void {
  const httpInstance = app.getHttpAdapter().getInstance();
  if (typeof httpInstance?.set === "function") {
    httpInstance.set("trust proxy", 1);
  }
  app.use(cookieParser());

  const configuredOrigins = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  const allowedOrigins = Array.from(
    new Set([
      "http://localhost:3000",
      "https://frontend-omega-sable-15.vercel.app",
      ...configuredOrigins,
    ])
  );

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });

  app.setGlobalPrefix("api");
}
