import "dotenv/config";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { SeedService } from "./modules/seed/seed.service";

async function runSeed() {
  process.env.SKIP_AUTO_SEED = "true";
  const app = await NestFactory.createApplicationContext(AppModule);
  const seedService = app.get(SeedService);
  await seedService.seedDatabase();
  await app.close();
}

runSeed()
  .then(() => {
    console.log("MongoDB seed completed successfully.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
