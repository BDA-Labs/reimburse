import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/lib/db";

// Na Vercel, confia nas URLs que ela fornece: o domínio de produção e, nos previews,
// as URLs por branch e por deployment. Localmente, usa o BETTER_AUTH_URL.
const vercelHosts =
  process.env.VERCEL_ENV === "production"
    ? [process.env.VERCEL_PROJECT_PRODUCTION_URL, process.env.VERCEL_URL]
    : [process.env.VERCEL_BRANCH_URL, process.env.VERCEL_URL];
const vercelOrigins = vercelHosts
  .filter(Boolean)
  .map((host) => `https://${host}`);

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? vercelOrigins[0],
  trustedOrigins: vercelOrigins,
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    // As contas são criadas pela empresa (veja prisma/seed.ts), não por cadastro público.
    disableSignUp: true,
  },
  user: {
    additionalFields: {
      role: {
        type: ["EMPLOYEE", "MANAGER", "FINANCE"],
        defaultValue: "EMPLOYEE",
        // O usuário nunca escolhe o próprio papel.
        input: false,
      },
    },
  },
  // Precisa ficar por último: permite ao Better Auth gravar cookies em Server Components e Route Handlers.
  plugins: [nextCookies()],
});
