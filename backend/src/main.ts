import "dotenv/config";
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { configureApp } from "./bootstrap";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  const port = Number(process.env.PORT || 4000);
  await app.listen(port);
  console.log(`Portfolia AI NestJS backend running on http://localhost:${port}/api`);
}

bootstrap();
