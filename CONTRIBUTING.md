# Contributing to Happydesigns Course

Thanks for improving Happydesigns Course. This repository combines a framework-independent authoring package, a reusable Nuxt reader layer, and a playground that exercises the integration contract.

## Prerequisites

- Node.js 22.22.3+, 24.15+, or 26+ (Node.js 24 LTS recommended)
- pnpm 11 (the version is pinned in `package.json`)
- A current checkout of sibling Happydesigns packages when working through local workspace overrides

Use pnpm only. Install dependencies from the repository root:

```bash
pnpm install
```

## Workspace ownership

| Path | Owns | Must not own |
| --- | --- | --- |
| `packages/course` | Generic schemas, Markdown parsing, deterministic validation, CLI, interchange types | Nuxt rendering, product workflows, SAP-specific fields |
| `packages/nuxt` | Course reader composition, Course-specific components and state, Comark frontmatter schema, Course variants | Routes, collection names, product persistence, generic UI primitives |
| `packages/nuxt/preview` | Shared reference /courses routes, layout, course fixtures, Comark content source and Studio route metadata | Normal Course runtime defaults or production course data |
| `playground` | Development host for the shared Course reference application | Copies of the shared catalog, reader routes or course fixtures |
| `docs` | Authoring contract, product boundaries, conversion guidance | Duplicated live Cora policy |
| `examples` | Small format examples and a standalone Nuxt training app | Production application logic |
| `skills` | Source-preserving AI-assisted authoring workflow | Runtime AI behavior |

Move a component to `happydesigns/ui` only when it is genuinely product-neutral. Keep Course navigation, progress, checkpoints, parameters, and project synchronization in this repository. Keep generic variant registry and resolution mechanics in `happydesigns/nuxt-variants`; Course capability names and defaults belong here.

## Development workflow

1. Start from a clean worktree and inspect the relevant package boundary.
2. Add or update tests before changing behavior where practical.
3. Keep Vue components focused. Put reusable state transitions and derived reader data in composables or pure utilities.
4. Use Nuxt conventions (`app/components`, `app/composables`, `app/utils`) so layer consumers receive normal auto-import behavior.
5. Prefer Nuxt UI components and semantic utilities such as `text-muted`, `bg-elevated`, and `border-default`. Check the generated `.nuxt/ui/<component>.ts` theme before overriding slots.
6. Keep routes and Comark content sources in the consuming application or optional preview layer.
7. Run the smallest relevant checks while iterating, then run the complete verification command before handing off.

Use conventional commits with a focused scope, for example:

```text
feat(nuxt): add replaceable course storage
refactor(reader): extract navigation model
docs: document the contribution workflow
```

## Validation

Run everything from the repository root:

```bash
pnpm verify
```

The command covers:

- all Vitest suites
- Nuxt runtime regression tests for progress sharing, preview isolation, and course changes
- TypeScript and Nuxt typechecking
- package and playground builds
- deterministic validation of the checked-in course examples
- a freshness check for the generated [Course API](docs/content/5.reference.md)

Pull requests also build the playground under its GitHub Pages base path and run both browser suites. After `pnpm verify`, run the following commands from the repository root in a POSIX shell. For a standalone playground build in a fresh checkout, first run `pnpm --filter @happydesigns/course-nuxt build` to generate the layer's TypeScript configuration.

```bash
NITRO_PRESET=github_pages NUXT_APP_BASE_URL=/course/ pnpm --filter @happydesigns/course-playground build
pnpm exec playwright install chromium
pnpm test:e2e
```

Use `pnpm test:playground` for the static build alone and `pnpm test:consumer` for the standalone app. To use an existing Chromium installation locally, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to its executable. CI uses Playwright's matching browser.

Keep the exact Nitro 3 version aligned in the private workspace's development dependencies and both apps' direct dependencies. The workspace pin covers layer preparation and the runtime fixture. Both app checks [compare the build metadata](test/check-nitro.mjs) against their own Nuxt and Nitro pins. The static build also exercises the snapshot route under `/course/`.

The packed test copies [the example](examples/nuxt-training) outside the workspace, runs [pnpm pack](https://pnpm.io/cli/pack) for both packages and installs them with strict peer checks. This fresh install resolves its own dependencies and requires registry access. It typechecks, exercises the dev server, builds the app, rejects an invalid lesson and tests the built server without its source content or generated input snapshot. The test uses port 4174 on loopback and removes the temporary app afterward. Workspace runtime tests use a separate fixture under `packages/nuxt/test/fixtures/runtime`.

Keep TypeScript on the 6.x line while `vue-tsc` relies on the JavaScript compiler API. A TypeScript 7 upgrade needs a compatible Vue compiler integration, not only a newer CLI.

During development, narrower commands are available:

```bash
pnpm test
pnpm typecheck
pnpm build
pnpm validate:examples
pnpm --filter @happydesigns/course-nuxt test
pnpm --filter @happydesigns/course-playground typecheck
```

Nuxt commands run directly through the Nuxt CLI. Stop the dev server before running a build or typecheck in the same checkout, since these commands share generated `.nuxt` artifacts. Use separate worktrees when running them concurrently, and do not leave background development servers running after validation.

## Change expectations

### Core schema or validation

- Define runtime contracts with Zod and infer TypeScript types from them.
- Add positive and negative tests.
- Preserve normalized, platform-independent file paths.
- Update the format documentation when author-facing behavior changes.

### Comark frontmatter schema

- Reuse core Zod fragments instead of copying shared fields.
- Keep the application-owned collection source and name configurable.
- Verify frontmatter against both the reader schema and deterministic CLI where applicable.
- Remember that fenced code is parsed as literal content; Course only adapts explicit `{{ $doc.input.<id> }}` bindings in Comark nodes and highlighted code tokens.

### Reader behavior

- Keep `CourseReader` as the stable composition root.
- Separate derived data, persistence, progress rules, and code-workspace state from presentation.
- Keep parser-specific code extraction in `app/utils/course-code-document.ts`. The code-step model and snapshot utilities contain data, not Vue VNodes; `CourseCodePanel` adapts this model to Nuxt UI. New content engines should supply the same model, including syntax tokens and code metadata.
- Preserve SSR and hydration safety; browser APIs must be accessed through guarded adapters.
- Use Nuxt UI/Reka UI interaction primitives for popovers, slideovers, collapsibles, focus management, and keyboard behavior.
- Test route changes without assuming the reader component is remounted.
- Check narrow mobile, narrow split-pane desktop, standard desktop, large desktop, keyboard navigation, and reduced motion.

### Public API

- Keep the supported surface deliberately small.
- Document new package exports in the README.
- Treat the `CourseReader` props, collection schema, exported types, and storage adapter as compatibility contracts.
- Avoid exporting internal components solely to make an implementation detail convenient.

Run `pnpm docs:generate` after editing a public contract. Review the generated Markdown alongside the source change. The workspace [generator](scripts/course-reference.mjs) reads the published type entry points, Vue reader props and slots, the content composable, Zod fields and layer defaults. It uses the existing build tools and stays outside both packages.

`pnpm docs:check` rebuilds core and checks for stale Markdown without rewriting it. The reference lists schema fields and required flags. Document cross-file rules, upgrade steps and learner-visible changes in the guides and changelog as well.

### Course content or conversion

- Never invent missing source material.
- Preserve source order and meaning.
- Mark ambiguity with `needsReview`.
- Keep runtime AI and API-key requirements out of shipped packages and content.
- Put SAP-specific guidance in the SAP profile rather than the generic schema.

## Documentation

- [Training app](docs/content/1.installation.md) for the packed consumer and learner journey
- [Reader guide](docs/content/3.reader.md) for routes, snapshot delivery and persistence
- [README](README.md): installation, integration, configuration, and public surface
- [MDC course format](docs/course-format.md): authoring contract
- [Conversion guidelines](docs/conversion-guidelines.md): source-preserving imports
- [Product vision](docs/product-vision.md): product and ecosystem boundaries

Documentation should describe stable repository behavior. Do not copy Cora's internal policy, schedules, or autonomous workflow rules into this repository.

### Preview the documentation

The private workspace app in `docs` renders the guides and generated reference with Docus and the pinned brand layer. The first preparation needs access to the public brand repository. The app uses local fonts and icons. Neither Course package loads Docus.

Run these commands from the workspace root after installing dependencies. Stop the dev server before typechecking or generating the static site.

```bash
pnpm docs:prepare
pnpm docs:dev
pnpm docs:typecheck
pnpm docs:build
```

Use relative Markdown links such as `./3.reader.md` between numbered guide files. GitHub opens the source and Nuxt Content resolves the page route. Follow the training link from the home page and check the guide links, code examples and narrow-screen layout.

`pnpm docs:build` checks the reference before writing `docs/.output/public`. A local build uses a loopback URL for discovery files. Set `NUXT_SITE_URL` to the approved origin for any hosted build. Check the sitemap, social images and raw Markdown against that origin. Static generation and the server typecheck are separate checks. Both must pass before shipping the host.
