import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // A CLI (migrations) precisa de conexão direta. Na Vercel, o Neon fornece isso como
    // DATABASE_URL_UNPOOLED; o app em si usa a DATABASE_URL com pooling.
    url: process.env.DATABASE_URL_UNPOOLED ?? env("DATABASE_URL"),
  },
});
