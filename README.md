# Happydesigns Course

Happydesigns Course is a deterministic toolkit for progressive technical courses. Authors write ordinary Markdown with Comark component syntax. Learners read the explanation while an optional project view accumulates the files introduced by each step.

The reader provides course navigation, lesson outlines, checkpoints, client-side progress, parameters, and a synchronized code workspace. Your application owns the routes, content source, product workflows and backend.

Runtime AI is out of scope. AI tools may assist authors during conversion, but published courses run without model APIs or API keys.

## Guides

- [Run a two-lesson course](docs/content/1.installation.md) with the packed CLI and Nuxt reader.
- [Author and validate a lesson](docs/content/2.authoring.md) with a learner input, a file and a checkpoint.
- [Connect the reader](docs/content/3.reader.md) to a route and try tab-local persistence.
- [Upgrade from 0.1.x](docs/content/4.upgrade.md) while preserving saved progress.
- [Check the generated API reference](docs/content/5.reference.md) for props, slots, schemas, exports and defaults.

## Packages

| Package | Responsibility |
| --- | --- |
| `@happydesigns/course` | Framework-independent Zod schemas, Markdown validation, interchange types, and CLI. |
| `@happydesigns/course-nuxt` | Nuxt 4 layer with the Comark reader, Course-specific UI, collection schema, and variants. |

`@happydesigns/ui` owns shared visual foundations. `@happydesigns/nuxt-variants` owns generic capability resolution. Course-specific navigation, progress, checkpoints, and code-workspace behavior stay in this repository.

The [MIT license](./LICENSE) covers the Course software only. It excludes learning materials and third-party content.

## Requirements

Use Node.js 24.15+ on the 24.x line and pnpm 11 (the workspace pins 11.29.1). The workspace also accepts Node.js 22.22.3+ on 22.x and Node.js 26+. The Nuxt layer requires Nuxt `^4.7.0`. The authoring CLI works independently of Nuxt and Nitro.

The [training app](examples/nuxt-training/package.json) and [playground](playground/package.json) pin Nuxt 4.7.1 and Nitro 3.0.26122300. On Nuxt 4.7, [select Nitro 3](https://nuxt.com/docs/4.x/getting-started/upgrade#testing-nitro-v3) by adding `nitro` directly to your app. Neither Course package chooses the server builder for you. After a build, check `versions.nitro` in `.output/nitro.json`. A transitive `nitropack` entry in the lockfile can coexist with an active Nitro 3 build.

## Try a complete course

Both packages are **0.2.0 candidates**. Build local archives from this checkout to try them together before release. Run these commands from the repository root in a POSIX shell.

```bash
pnpm install --frozen-lockfile
training_app="$(mktemp -d)"
cp -R examples/nuxt-training/. "$training_app/"
pnpm --filter @happydesigns/course --filter @happydesigns/course-nuxt pack --out "$training_app/%s.tgz"
cd "$training_app"
pnpm install --strict-peer-dependencies
pnpm dev
```

Follow **Open training** on the local Nuxt page. Start the course, change **Team name**, then scroll to the HTML example. Check **I saved the file** and reload. Return to the overview and choose **Continue course** to open the second lesson.

Edit [the first lesson](examples/nuxt-training/content/training/1.prepare.md) in the temporary app. Run `pnpm run content` there in a second terminal, then reload the page. This validates the directory and rebuilds the snapshot. The same step runs automatically before `pnpm dev` and `pnpm build`. With the dev server stopped, run `pnpm typecheck` and `pnpm build` to check the app.

## Minimal Nuxt reader

For an existing [Nuxt 4 app](https://nuxt.com/docs/4.x/guide/going-further/layers), copy both archives to its root. Install the packages the app imports directly, including the Comark Vue renderer for Nuxt's generated imports.

```bash
pnpm add --save-exact nuxt@4.7.1 nitro@3.0.26122300
pnpm add --save-exact ./happydesigns-course.tgz ./happydesigns-course-nuxt.tgz @nuxt/ui@4.13.3 tailwindcss@4.3.5 @comark/vue@0.11.0
```

With pnpm 11, review build-script permissions in your host. The [example policy](examples/nuxt-training/pnpm-workspace.yaml) covers this app's dependencies.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  extends: ["@happydesigns/course-nuxt"],
  compatibilityDate: "2026-08-10",
  css: ["~/assets/css/main.css"],
  icon: { fallbackToApi: false },
  devtools: { enabled: false }
});
```

Follow the [Nuxt UI setup](https://ui.nuxt.com/docs/getting-started/installation/nuxt) for the CSS file and app wrapper. The layer registers the modules.

```css
/* app/assets/css/main.css */
@import "tailwindcss";
@import "@nuxt/ui";
```

```vue
<!-- app/app.vue -->
<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
```

This one-page reader expects a home route at `/`. Visit `/training` to read it. The inline document illustrates the component contract. Author real lessons in Markdown.

```vue
<!-- app/pages/training.vue -->
<script setup lang="ts">
import type { CoursePage } from "@happydesigns/course-nuxt/types";

const course: CoursePage = {
  path: "/training",
  title: "First workshop",
  description: "Get your editor ready.",
  meta: {},
  nodes: [["p", {}, "Open a new file and save it as index.html."]]
};
</script>

<template>
  <CourseReader :course="course" :back="{ label: 'Home', to: '/' }" />
</template>
```

### Connect Markdown

The [training app](examples/nuxt-training) shows one public course with two lessons. Its [content configuration](examples/nuxt-training/content.mjs) turns Markdown into `server/assets/materials/snapshot.json`. A [Nitro route](examples/nuxt-training/server/api/materials/snapshot.json.get.ts) serves that snapshot for browser navigation and direct server-rendered requests.

The [page adapter](examples/nuxt-training/app/pages/training/%5B...slug%5D.vue) calls `useCourseContent("/api/materials", "materials").all()`, which reads `/api/materials/snapshot.json` and validates page metadata. The second argument must match the instance name in `createContent("materials", …)`. Omit it for a default instance. The page passes the overview, active page and lessons to `CourseReader`. The base layer adds no routes, sample catalog or API. Bundle file icons for your examples as shown in [nuxt.config.ts](examples/nuxt-training/nuxt.config.ts).

The example sends **all** documents to the browser. Keep it to public material and a single course. For a larger catalog, use a metadata list and load one course at a time. For restricted material, enforce access on the server before returning any documents. See [Comark integration](docs/comark.md) for the reference routes.

## Upgrade from 0.1.x

Move both packages together. After an approved release, pin `@happydesigns/course` and `@happydesigns/course-nuxt` to `0.2.0` in the host and regenerate its lockfile. Until then use the two archives above. Update the host's Nuxt version, Comark imports and snapshots following the [migration checklist](docs/comark.md#upgrade-checklist). Run the CLI on every course directory before rebuilding. Keep course IDs, lesson paths, input IDs, checkpoint IDs and storage prefixes stable to preserve browser progress.

## Authoring

Courses are directories of Markdown pages:

```text
content/courses/my-course/
  0.index.md
  1.getting-started.md
  2.build-the-feature.md
  3.verify-the-result.md
```

Use one `pageType: course` overview. Every lesson needs `pageType: lesson`, the same `courseId` and a unique nonnegative integer `order`. Course-wide inputs use explicit `{{ $doc.input.<id> }}` bindings. Code steps use the `code-tree-intersection` MDC component, and meaningful outcomes use `course-checkpoint` components with stable IDs. Their order and the lesson progress are derived from the content tree, so checkpoint IDs do not need to be repeated in frontmatter.

The project view derives typed code steps directly from the content tree. Earlier lessons form its baseline. Scrolling selects the current lesson's file versions through the active step. Changing a course input updates filenames, displayed code and clipboard text from the original placeholders. Historical lessons do not mount hidden renderers, and Vue components are created only for presentation in the code panel.

Published overviews use a Semantic Versioning `version` and a `date` in `YYYY-MM-DD` format. The date identifies when that content version was published and is rendered as “Updated”. Learner progress is keyed by the stable `courseId`. Changing metadata alone does not reset it.

See [MDC course format](docs/course-format.md) for the complete contract and [conversion guidelines](docs/conversion-guidelines.md) for source-preserving imports.

Validate the whole course from the installed host so the CLI checks shared inputs and lesson order.

```bash
pnpm exec course validate content/training
```

## Optional brand preview

The existing playground can be embedded in ID Studio without copying the course reader or examples. Set `ID_PREVIEW_MODULE` to the installed `@happydesigns/id/preview` entrypoint (or an absolute local module path), and `ID_STUDIO_ORIGIN` to the exact Studio origin. It registers the `course` preview under `/courses`. Set `ID_PREVIEW_BUILD=1` only for a dedicated published preview build. Normal builds omit the bridge.

For native-brand verification, `ID_BRAND_LAYER` adds an optional generated Nuxt layer and `ID_BRAND_CSS` replaces the playground CSS entry with one importing the existing entry followed by brand styles. `ID_BRAND_UI` points to the original brand UI configuration as JSON so temporary edits replace brand defaults while keeping app overrides. A native consumer build needs only the layer and CSS variables; ID is not a runtime dependency. These options affect the playground, not the Course package.

## Configuration

Course capabilities are configured through `@happydesigns/nuxt-variants`. The layer provides defaults, while applications may override presentation behavior in `app/app.config.ts`.

```ts
export default defineAppConfig({
  variants: {
    courseMetadata: {
      config: {
        courseMetadata: { dateLocale: "de-DE", draftLabel: "Entwurf" }
      }
    },
    courseInputs: {
      config: {
        courseInputs: { enabled: true }
      }
    },
    courseProgress: {
      config: {
        courseProgress: { storagePrefix: "training-progress" }
      }
    },
    courseCodeStage: {
      config: {
        courseCodeStage: { label: "Projektdateien", defaultTreeWidth: 320 }
      }
    }
  }
});
```

Keep the Markdown independent of these defaults. Changing the progress prefix selects a different browser storage key.

## Persistence

The default adapter stores progress, parameter values, and reader preferences in browser `localStorage`. Reads and writes fail safely during SSR or when browser storage is unavailable.

To replace persistence, provide a synchronous adapter in a parent component’s setup function. Here `myStore` is your application’s storage service.

```ts
import type { CourseStorage } from "@happydesigns/course-nuxt/types";
import { provideCourseStorage } from "@happydesigns/course-nuxt/storage";

const storage: CourseStorage = {
  getItem: (key) => myStore.read(key),
  setItem: (key, value) => myStore.write(key, value)
};

provideCourseStorage(storage);
```

Provide the adapter in an ancestor of `CourseReader`. Each provider owns both persistence and the live progress state of its descendant readers. Separate providers stay isolated even when they render the same course. Readers without a custom provider share learner progress across routes in the Nuxt application. Product-specific synchronization, accounts, permissions, and conflicts remain application concerns.

## Public surface

Use `@happydesigns/course` for validation in Node. The `@happydesigns/course/reader` entry exposes browser-safe input, relationship, version and date helpers without importing the Markdown parser or Node path validation.

The following entries belong to `@happydesigns/course-nuxt`.

| Export | Use |
| --- | --- |
| package root | Nuxt layer used through `extends` |
| `/preview` | Optional catalog, example routes, content endpoints and preview layout |
| `/highlighting` | Build-time Shiki transformer for parameterized code |
| `/schemas` | Source-independent course metadata and variant schemas |
| `/types` | Course page, input, progress, link, and storage contracts |
| `/storage` | Default storage implementation and persistence injection helpers |

Reader components and composables under the Nuxt layer are auto-imported by Nuxt. `CourseReader` is the primary supported rendering entry point. Smaller components remain composition details unless documented here.

`CourseReader` also exposes a `body` slot with `{ page, data, components }`. A custom renderer must render the supplied `page.nodes` (already annotated with code-step indices and resolved inputs), pass `data` to its binding context, and register `components` for Course checkpoints and code intersections. Omitting the slot uses Comark’s `MarkdownDocument` and the prose components registered by `@comark/vue/nuxt`.

## Development

```bash
pnpm install --frozen-lockfile
pnpm verify
pnpm exec playwright install chromium
pnpm test:consumer
```

Run these commands in the repository root. `pnpm test:consumer` installs both archives outside the workspace and drives the example in development and after building. `pnpm dev` starts the playground. `pnpm verify` runs unit tests, typechecking, all workspace builds, deterministic example validation and the API reference check.

See [CONTRIBUTING.md](CONTRIBUTING.md) for repository boundaries, change expectations, and the validation matrix.

## Shared Course application

`@happydesigns/course-nuxt/preview` is the optional reference application. It owns
`/courses`, the course and lesson routes beneath it, their shared header, and the
`coursePreview` Comark Content source. The playground and Brand Studio both render
these exact pages. The old playground `/academy` URL redirects to `/courses`.

Use the app wrapper and CSS above. Install the icon sets for the bundled examples in the host. The preview supplies the file-extension mappings.

```bash
pnpm add @iconify-json/material-icon-theme@1.2.78 @iconify-json/vscode-icons@1.2.110 @iconify-json/simple-icons@1.2.107
```

```ts
// Replace the base layer in nuxt.config.ts
extends: ["@happydesigns/course-nuxt/preview"]
```

The existing RAP120 course, AI-chat tutorial and authoring guide live once in
`packages/nuxt/preview/content/courses`. Their original source attribution and
course content are preserved. The catalog opens the full CourseReader, including
lesson navigation, checkpoints, parameters and the synchronized code workspace.

The layer registers `idStudio.templates.course` with `/courses` as its route and
route boundary. ID's existing route-preview protocol applies the brand and
synchronizes navigation. Course does not depend on ID. The preview layout reads
brand identity from app config while retaining the same Course navigation and UI.

Normal `/courses` visits use the existing browser-backed learner storage. Within
Studio (`idPreview=course`), each frame's persistent layout provides an in-memory
store for progress, parameters and reader preferences. Navigation between catalog
and lessons keeps that store. Original and draft frames never share learner state
or modify the normal Course application's progress.

Only the optional `/preview` entry adds routes, sample content and Studio metadata.
The base Course layer remains route-free and collection-free for applications
that supply their own routing and courses. Do not copy the reference application
or create a simplified renderer for a separate host.

### Highlighting parameterized code

When supplying your own content pipeline, pass `courseInputHighlighting()` from
`@happydesigns/course-nuxt/highlighting` to Comark's Shiki `transformers` option.
The preview already does this. It keeps Course placeholder punctuation out of the
language grammar and restores the template text before learner values are inserted.
Use parameters for identifiers, literal contents or numeric values. Language-changing fragments require highlighting after substitution.
