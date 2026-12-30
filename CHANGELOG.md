# Changelog

## 0.2.0 — Unreleased

This candidate pairs `@happydesigns/course` and `@happydesigns/course-nuxt`. The Nuxt layer requires core `^0.2.0` for its browser entry point. Review both archives together. After approval, release core first and update consumers to both `0.2.0` packages in one lockfile change.

### Migration

- Use Nuxt `^4.7.0` and Nuxt UI `^4.13.3`. The playground and training app select Nitro 3.0.26122300 directly. The preview now handles deployments under a path such as `/course/`. The core and layer have no Nitro dependency.
- The layer registers `@comark/vue/nuxt`. Use Comark 0.11.0 and Comark Content 0.9.1 together. Replace `comarkContent` with `createContent`, register the Markdown plugins explicitly and rebuild snapshots. Pass the instance name to `useCourseContent` for named snapshots. See the [upgrade checklist](docs/comark.md#upgrade-checklist).
- Directory validation now rejects multiple overviews, missing lesson metadata, mismatched course IDs, duplicate lesson positions and lesson-local input definitions. Give each lesson a unique nonnegative `order` and move input definitions to the overview. Keep their IDs and existing lesson paths stable.
- `pnpm test:e2e` runs the static playground and packed consumer suites. Use `pnpm test:playground` for the static suite alone.

### Reader and authoring

- The overview now shows “Continue course” after the first required checkpoint, even partway through a lesson. “Review course” still appears once all required lessons are complete.
- Undated overviews and untitled checkpoints follow the Nuxt UI locale set on `UApp`. German readers see “Entwurf” and “Kontrollpunkt”. A configured `draftLabel` and an author's checkpoint title still take precedence.
- Browser consumers can import `@happydesigns/course/reader` without loading Node path validation. The public `@happydesigns/course-nuxt/schemas` entry no longer loads Node-only schema adapters in the browser. Existing root exports and the Nuxt storage interface remain available.
- The project panel follows jumps to the end of a short lesson, including on tall screens. The optional preview now carries its own file icon mappings.
- The [standalone training app](examples/nuxt-training) validates Markdown, builds a snapshot and serves the same lesson on direct requests and client navigation. Its browser tests cover parameter changes, checkpoints, resume and completion.
- The [reader guide](docs/content/3.reader.md) shows how to limit progress to a browser tab. The [API reference](docs/content/5.reference.md) is generated from the source contracts and checked by `pnpm verify`.
