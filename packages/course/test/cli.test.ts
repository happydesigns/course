import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const cli = fileURLToPath(new URL("../src/cli.ts", import.meta.url));
const overview = "pageType: course\ncourseId: workshop";
const lesson = "pageType: lesson\ncourseId: workshop\norder: 0";

function validateDirectory(...pages: string[]) {
  const directory = mkdtempSync(join(tmpdir(), "course-cli-"));
  try {
    pages.forEach((metadata, index) => {
      const name = index === 0 ? "0.index.md" : `${index}.lesson.md`;
      const [frontmatter, body = "Read this page."] = metadata.split("\n---\n");
      writeFileSync(join(directory, name), `---
title: Workshop
description: A short exercise.
${frontmatter}
---
${body}
`);
    });
    return spawnSync(process.execPath, ["--import", "tsx", cli, "validate", directory], {
      encoding: "utf8"
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

describe("course validate <directory>", () => {
  it("preserves a standalone overview without a courseId", () => {
    const result = validateDirectory("pageType: course");
    expect(result.status, result.stderr).toBe(0);
  });

  it("checks inherited input references in the context of the complete course", () => {
    const course = `${overview}\ninputs:\n  - id: team\n    label: Team`;
    const page = `${lesson}\n---\nWelcome {{ $doc.input.team }}.\n`;
    const valid = validateDirectory(course, page);
    expect(valid.status, valid.stderr).toBe(0);
    const invalid = validateDirectory(course, page.replace("input.team", "input.typo"));
    expect(invalid.status).toBe(1);
    expect(invalid.stderr).toMatch(/course-input.*typo/);
  });

  it("accepts zero-based positions, gaps and optional lessons", () => {
    const result = validateDirectory(overview, lesson, "pageType: lesson\ncourseId: workshop\norder: 3\noptional: true");
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain("2 lesson(s)");
  });

  it.each([
    [
      "an input declared only in a lesson that the reader cannot resolve",
      [overview, `${lesson}\ninputs:\n  - id: group\n    label: Group\n---\nWelcome {{ $doc.input.group }}.`],
      /1\.lesson\.md.*inputs.*0\.index\.md/
    ],
    ["missing overview", [lesson], /overview/],
    ["multiple overviews", [overview, overview], /overview.*1\.lesson\.md/],
    ["missing course identity", ["pageType: course", lesson], /0\.index\.md.*courseId/],
    ["missing lesson type", [overview, "courseId: workshop\norder: 1"], /1\.lesson\.md.*pageType/],
    ["missing lesson identity", [overview, "pageType: lesson\norder: 1"], /1\.lesson\.md.*courseId/],
    ["wrong course identity", [overview, "pageType: lesson\ncourseId: another\norder: 1"], /1\.lesson\.md.*workshop/],
    ["missing position", [overview, "pageType: lesson\ncourseId: workshop"], /1\.lesson\.md.*order/],
    ["duplicate position", [overview, lesson, lesson], /2\.lesson\.md.*order.*1\.lesson\.md/]
  ] as const)("rejects %s", (_, pages, message) => {
    const result = validateDirectory(...pages);
    expect(result.status, result.stderr).toBe(1);
    expect(result.stderr).toMatch(message);
    expect(result.stdout).not.toContain("OK:");
  });
});
