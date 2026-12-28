import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeSnapshots } from 'comark-content/build';
import { createPreviewContent } from './content';
const sourceDir = fileURLToPath(new URL('./content', import.meta.url));
const previewContent = createPreviewContent(sourceDir);
export default defineNuxtConfig({
  runtimeConfig: { coursePreviewContentDir: sourceDir },
  $meta: { name: '@happydesigns/course-preview' },
  extends: ['..'],
  css: [fileURLToPath(new URL('./app/assets/css/transitions.css', import.meta.url))],
  app: { pageTransition: { name: 'course-page', mode: 'out-in' } },
  icon: {
    clientBundle: {
      icons: [
        "lucide:square-library",
        "material-icon-theme:abap",
        "material-icon-theme:cds",
        "simple-icons:github",
        "vscode-icons:file-type-bun",
        "vscode-icons:file-type-css",
        "vscode-icons:file-type-dotenv",
        "vscode-icons:file-type-markdown",
        "vscode-icons:file-type-npm",
        "vscode-icons:file-type-nuxt",
        "vscode-icons:file-type-pnpm",
        "vscode-icons:file-type-shell",
        "vscode-icons:file-type-text",
        "vscode-icons:file-type-typescript",
        "vscode-icons:file-type-vue",
        "vscode-icons:file-type-yarn"
      ],
      scan: true
    }
  },
  hooks: {
    'nitro:config': async (config) => {
      const dir = resolve(config.buildDir!, 'course-preview');
      config.serverAssets ??= [];
      config.serverAssets.push({ baseName: 'course-preview', dir });
      config.prerender ??= {};
      config.prerender.routes ??= [];
      config.prerender.routes.push("/api/course-preview/snapshot.json", "/api/course-preview/catalog.json", "/courses");
    },
    "nitro:build:before": async (nitro) => {
      // Nitro resolves the build-directory alias before server assets are read.
      const asset = nitro.options.serverAssets.find(item => item.baseName === "course-preview")!;
      await writeSnapshots(previewContent, { dir: asset.dir });
      const entries = await previewContent.list();
      const routes = nitro.options.prerender.routes ??= [];
      routes.push(...entries.map(file => file.path));
      const slugs = new Set(entries.map(file => file.path.split("/")[2]));
      routes.push(...[...slugs].map(slug => `/api/course-preview/courses/${slug}/data.json`));
    }
  }
});
