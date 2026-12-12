# Comark integration

Course validates Markdown with Comark and renders native nodes with `MarkdownDocument`. The [Vue integration](https://comark.dev/rendering/vue) registers the renderer and finds Nuxt UI prose components. Course supplies the checkpoint and code-step components. The default reader layer extends `@happydesigns/ui` 0.20.2. Its base layer does not activate Nuxt Content. The optional UI content layer is separate. The playground keeps MDC for comparison tests.

## One public course

Start with the [packed training example](../examples/nuxt-training). The host controls the filesystem source, API path and page routes.

1. `pnpm run content` calls `course validate content/training` before running the [Comark Content](https://github.com/comarkdown/comark-content) snapshot command. A failed validation stops generation. The [content configuration](../examples/nuxt-training/content.mjs) sets `autoClose: false`, nested heading IDs, a table of contents and syntax highlighting.
2. The [server route](../examples/nuxt-training/server/api/materials/snapshot.json.get.ts) reads `materials/snapshot.json` from [Nitro server assets](https://v2.nitro.build/guide/assets). A browser can load a file under `public/` during development even when server-side requests cannot resolve it. The route makes the same data available during SSR, navigation and reloads.
3. The [training page](../examples/nuxt-training/app/pages/training/%5B...slug%5D.vue) loads `useCourseContent("/api/materials").all` with [useAsyncData](https://nuxt.com/docs/4.x/api/composables/use-async-data) and selects a page by normalized route path and course ID. A missing lesson returns HTTP 404. The example assumes one overview. Use a distinct data key per source if you introduce multiple collections.

The snapshot includes every document in the configured source and this API serves it publicly. Keep private material out of this source. The example requires a Nitro server. For static sites, prerender both the reader routes and their JSON endpoints, including the host's base path.

## Reference catalog

The playground extends `@happydesigns/course-nuxt/preview`. The optional layer registers one [Comark Content source](../packages/nuxt/preview/content.ts) and its own `/courses` pages. It exposes the following public endpoints.

| Endpoint | Purpose |
| --- | --- |
| `/api/course-preview/catalog.json` | Overview and lesson metadata with checkpoints |
| `/api/course-preview/courses/<slug>/data.json` | The selected course and its lessons |
| `/api/course-preview/snapshot.json` | Complete snapshot for clients that explicitly need every document |

The [preview build hook](../packages/nuxt/preview/nuxt.config.ts) calls `writeSnapshots`, bundles the result as server assets and lists the routes for prerendering. `withSnapshot` retains the filesystem source for development. The dev watcher normalizes Windows separators before parsing so edits and removals use the same paths as the initial scan. Only the optional preview maps file extensions from its examples. Hosts using that layer should install the [corresponding icon sets](../README.md#shared-course-application).

## Upgrade checklist

1. Pair both 0.2.0 artifacts. Use Nuxt `^4.6.3` and Nuxt UI `^4.13.2`. If your host registered `@comark/nuxt`, remove the old module and dependency. The Course layer registers `@comark/vue/nuxt`. Include `@comark/vue@0.10.1` in the app for generated Nuxt imports.
2. In custom parsers, align `comark`, `@comark/vue` and `@comark/plugin-shiki` on 0.10.1 with `comark-content` 0.7.0. The [Comark 0.10 migration](https://github.com/comarkdown/comark/releases/tag/v0.10.0) moves highlighting out of `comark/plugins/shiki`. Update any direct Shiki import to the tested 4.6.1 version. The [example pipeline](../examples/nuxt-training/content.mjs) uses the following transformer to keep placeholders intact across highlighted tokens.

   ```js
   import shiki from "@comark/plugin-shiki";
   import { courseInputHighlighting } from "@happydesigns/course-nuxt/highlighting";

   const highlighting = shiki({ transformers: [courseInputHighlighting()] });
   ```

3. Set `headingIds: "nested"` for existing nested headings. Regenerate snapshots from the Markdown sources and verify old deep links. Never mix snapshots from two parser versions in one build.
4. Validate each course directory separately. Use one `pageType: course` overview and give every lesson the same `courseId`, `pageType: lesson` and a unique integer `order` of zero or greater. A standalone file can still be checked individually. See the [source format](course-format.md#markdown-source).
5. Preserve progress keys and test a direct lesson URL, a reload after setting a checkpoint and a changed parameter in both prose and code. In the repository, `pnpm test:consumer` runs those checks against the archives.
