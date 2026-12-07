import "dotenv/config";
import { defineConfig } from "prisma/config";

// Client generation must work before .env exists. Database commands read the
// connection URLs from schema.prisma only when they actually need a database.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
});
