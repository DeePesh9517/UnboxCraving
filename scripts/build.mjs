import { execSync } from "node:child_process";

function run(cmd) {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
}

run("npx prisma generate");

const dbUrl = process.env.DATABASE_URL?.trim();
if (dbUrl && /^postgres(ql)?:\/\//i.test(dbUrl)) {
  console.log("PostgreSQL DATABASE_URL detected — syncing Prisma schema...");
  run("npx prisma db push --skip-generate");
} else {
  console.log(
    "No PostgreSQL DATABASE_URL set — skipping prisma db push (using local/tmp fallback)."
  );
}

run("npx next build");
