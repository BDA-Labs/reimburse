import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/lib/db";

// On Vercel, trust the URLs it provides: the production domain, and on preview
// deployments the per-branch and per-deployment URLs. Locally, BETTER_AUTH_URL is used.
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
    // Accounts are created by the company (see prisma/seed.ts), not by public sign-up.
    disableSignUp: true,
  },
  user: {
    additionalFields: {
      role: {
        type: ["EMPLOYEE", "MANAGER", "FINANCE"],
        defaultValue: "EMPLOYEE",
        // Users can never choose their own role.
        input: false,
      },
    },
  },
  // Must stay last: lets Better Auth set cookies from Server Components and Route Handlers.
  plugins: [nextCookies()],
});
