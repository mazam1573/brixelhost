// Runs during `npm run build` (e.g. on Hostinger, where there is no SSH step).
// 1. Syncs the Prisma schema to the database (`prisma db push`). It refuses changes
//    that would lose data, so an unsafe schema change fails here instead of silently.
// 2. Seeds the catalog and admin user only when the database has no users yet, so
//    later builds never overwrite what was edited in the admin panel.
// Skip it with SKIP_DB_SETUP=1.
import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const run = (cmd) => execSync(cmd, { stdio: "inherit", env: process.env });

if (process.env.SKIP_DB_SETUP === "1") {
  console.log("[db-setup] SKIP_DB_SETUP=1, skipping");
  process.exit(0);
}
if (!process.env.DATABASE_URL) {
  console.log("[db-setup] DATABASE_URL not set, skipping");
  process.exit(0);
}

console.log("[db-setup] prisma db push");
run("npx prisma db push --skip-generate");

const db = new PrismaClient();
try {
  const users = await db.user.count();
  if (users === 0) {
    console.log("[db-setup] empty database, seeding");
    run("npx tsx prisma/seed.ts");
  } else {
    console.log(`[db-setup] ${users} users found, not seeding`);
  }
} finally {
  await db.$disconnect();
}
