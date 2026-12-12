import shiki from "@comark/plugin-shiki";
import { courseInputHighlighting } from "@happydesigns/course-nuxt/highlighting";
import { comarkContent } from "comark-content";
import fs from "comark-content/sources/fs";
import toc from "comark/plugins/toc";

export default comarkContent("materials", {
  source: fs("./content"),
  markdown: {
    autoClose: false,
    headingIds: "nested",
    plugins: [toc({ depth: 2 }), shiki({ transformers: [courseInputHighlighting()] })]
  },
  onError: "throw"
});
