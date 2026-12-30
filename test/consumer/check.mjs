import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkNitro } from "../check-nitro.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const app = mkdtempSync(join(tmpdir(), "course-consumer-"));

function pnpm(cwd, args, options = {}) {
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd,
    stdio: "inherit",
    ...options
  });
}

function checkReader(mode, ...args) {
  pnpm(root, ["exec", "playwright", "test", "--config", "test/consumer/playwright.config.ts", ...args], {
    env: { ...process.env, COURSE_TEST_APP: app, COURSE_TEST_MODE: mode }
  });
}

try {
  // Keep workspace links, hoisted dependencies and generated Nuxt files out of the host.
  for (const entry of ["app", "content", "server/api", "content.mjs", "nuxt.config.ts", "package.json", "pnpm-workspace.yaml", "tsconfig.json"]) {
    cpSync(join(root, "examples/nuxt-training", entry), join(app, entry), { recursive: true });
  }
  pnpm(root, [
    "--filter", "@happydesigns/course", "--filter", "@happydesigns/course-nuxt",
    "pack", "--out", join(app, "%s.tgz")
  ]);
  pnpm(app, ["install", "--no-frozen-lockfile", "--strict-peer-dependencies"]);
  pnpm(app, ["typecheck"]);
  checkReader("dev", "--project=chromium", "--grep", "@dev");
  pnpm(app, ["build"]);
  checkNitro(app);

  // The installed binary must also fail the build for inconsistent author input.
  const lessons = join(app, "content/training");
  copyFileSync(join(lessons, "2.verify.md"), join(lessons, "3.duplicate.md"));
  assert.throws(
    () => pnpm(app, ["exec", "course", "validate", "content/training"], { stdio: "pipe" }),
    error => error.status === 1 && /3\.duplicate\.md.*order.*2\.verify\.md/.test(error.stderr)
  );
  rmSync(join(app, "content"), { recursive: true });
  rmSync(join(app, "server/assets"), { recursive: true });
  checkReader("build");
} finally {
  rmSync(app, { recursive: true, force: true });
}
