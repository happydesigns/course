import shiki from "@comark/plugin-shiki";
import { courseInputHighlighting } from "@happydesigns/course-nuxt/highlighting";
import { createContent } from "comark-content";
import fs from "comark-content/sources/fs";
import linkify from "comark/plugins/linkify";
import html from "comark/plugins/html";
import alert from "comark/plugins/alert";
import taskList from "comark/plugins/task-list";
import components from "comark/plugins/components";
import attributes from "comark/plugins/attributes";
import security from "comark/plugins/security";
import toc from "comark/plugins/toc";

export default createContent("materials", {
  source: fs("./content"),
  markdown: {
    headingIds: "nested",
    // Comark Content uses the core parser. Match the validator's full Markdown syntax.
    plugins: [
      linkify(), html(), alert(), taskList(), components(), attributes(),
      toc({ depth: 2 }),
      shiki({ transformers: [courseInputHighlighting()] }),
      security()
    ]
  },
  onError: "throw"
});
