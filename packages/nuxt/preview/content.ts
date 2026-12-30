import { createContent } from "comark-content";
import fs from "comark-content/sources/fs";
import { withSnapshot, type SnapshotLoader } from "comark-content/sources/snapshot";
import { courseInputHighlighting } from "@happydesigns/course-nuxt/highlighting";
import shiki from "@comark/plugin-shiki";
import linkify from "comark/plugins/linkify";
import html from "comark/plugins/html";
import alert from "comark/plugins/alert";
import taskList from "comark/plugins/task-list";
import components from "comark/plugins/components";
import attributes from "comark/plugins/attributes";
import security from "comark/plugins/security";
import toc from "comark/plugins/toc";
import abap from "shiki/langs/abap.mjs";

export function createPreviewContent(sourceDir: string, loadSnapshot?: SnapshotLoader) {
  const source = fs(sourceDir);
  const watch = source.watch;
  // The fs driver emits native Windows separators, while Comark's index uses '/'.
  // Normalize before parsing so updates/removals address the original document.
  if (watch) source.watch = callback => watch((event, key) => callback(event, key.replace(/\\/g, "/")));

  return createContent("coursePreview", {
    basePath: "/api/course-preview",
    source: loadSnapshot ? withSnapshot(source, loadSnapshot) : source,
    markdown: {
      headingIds: "nested",
      // Comark Content uses the core parser. Match the validator's full Markdown syntax.
      plugins: [
        linkify(), html(), alert(), taskList(), components(), attributes(),
        toc({ depth: 2 }),
        shiki({ languages: [abap], transformers: [courseInputHighlighting()] }),
        security()
      ]
    },
    onError: "throw"
  });
}
