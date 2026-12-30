# Comark integration

Course validates Markdown with Comark and renders native nodes with `MarkdownDocument`. The [Vue integration](https://comark.dev/rendering/vue) registers the renderer and finds Nuxt UI prose components. Course supplies the checkpoint and code-step components. The default reader layer extends `@happydesigns/ui` 0.20.2. Its base layer does not activate Nuxt Content. The optional UI content layer is separate. The playground keeps MDC for comparison tests.

## One public course

Start with the [packed training example](../examples/nuxt-training). The host controls the filesystem source, API path and page routes.

1. `pnpm run content` calls `course validate content/training` before running the [Comark Content](https://github.com/comarkdown/comark-content) snapshot command. A failed validation stops generation. The [content configuration](../examples/nuxt-training/content.mjs) names the instance `materials` and registers the Markdown plugins for components, attributes, nested headings and highlighted code.
2. The [server route](../examples/nuxt-training/server/api/materials/snapshot.json.get.ts) uses [Nitro 3 storage](https://nitro.build/docs/storage) to read `materials/snapshot.json` from `useKV("assets:server")`. The route makes the same data available during SSR, navigation and reloads.
3. The [training page](../examples/nuxt-training/app/pages/training/%5B...slug%5D.vue) loads `useCourseContent("/api/materials", "materials").all` with [useAsyncData](https://nuxt.com/docs/4.x/api/composables/use-async-data) and selects a page by normalized route path and course ID. A missing lesson returns HTTP 404. The example assumes one overview. Use a distinct data key per source if you introduce multiple collections.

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

1. Pair both 0.2.0 archives with Nuxt `^4.7.0` and Nuxt UI `^4.13.3`. For the [example server](../examples/nuxt-training/package.json), install `nitro@3.0.26122300` directly in the host. Nuxt 4.7 keeps its [compatibility layer](https://nuxt.com/docs/4.x/getting-started/upgrade#testing-nitro-v3) enabled by default. Check the built version in `.output/nitro.json` and test the configured base path.
2. Remove any old `@comark/nuxt` registration and dependency. The layer registers `@comark/vue/nuxt`. Keep `@comark/vue` in the app for generated imports. For the [example pipeline](../examples/nuxt-training/content.mjs), install the parser, Vue integration and Shiki plugin together.

   ```bash
   pnpm add --save-exact comark@0.11.0 @comark/vue@0.11.0 @comark/plugin-shiki@0.11.0 comark-content@0.9.1
   ```

3. Replace `comarkContent` with `createContent` in both the build configuration and any custom `comark-content/runtime` reader. The core parser leaves auto-closing off. Copy the example's plugin list, including `components()` and `attributes()` for checkpoints and code steps, and keep `security()` last. Replace `comark/plugins/shiki` with `@comark/plugin-shiki`. If importing Shiki languages directly, use Shiki 4.8.2. This transformer preserves placeholders across highlighted tokens.

   ```js
   import shiki from "@comark/plugin-shiki";
   import { courseInputHighlighting } from "@happydesigns/course-nuxt/highlighting";

   const highlighting = shiki({ transformers: [courseInputHighlighting()] });
   ```

4. Pass the producer's instance name as the second argument to `useCourseContent` for named snapshots. If Comark reports `JC_S1008`, compare that argument with the first argument to `createContent`. For an unnamed source, keep the default `useCourseContent()`.
5. Validate each course directory separately. Use one `pageType: course` overview and give every lesson the same `courseId`, `pageType: lesson` and a unique integer `order` of zero or greater. Move all input declarations to the overview and keep the same IDs in lesson bindings. A standalone file can still be checked individually. See the [source format](course-format.md#markdown-source).
6. Set `headingIds: "nested"` for existing nested headings. Regenerate snapshots from Markdown with `pnpm run content` in the example. Preserve progress keys and test a direct lesson URL, a reload after setting a checkpoint and a changed parameter in both prose and code. In the repository, `pnpm test:consumer` runs those checks against the archives.
7. Reopen a course with progress saved by the previous version. If you add a mandatory checkpoint to a completed lesson, plan a [progress migration](course-format.md#navigation-and-progress) before requiring reassessment.
