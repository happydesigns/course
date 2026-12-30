import { createPreviewContent } from "../../content";

// Resolve storage through the host's server imports. Build tools read Markdown directly.
export const previewContent = createPreviewContent(
  useRuntimeConfig().coursePreviewContentDir,
  () => useStorage("assets:course-preview").getItem("coursePreview/snapshot.json")
);
