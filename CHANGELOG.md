# Changelog

## 0.2.0 — Unreleased

This candidate pairs `@happydesigns/course` and `@happydesigns/course-nuxt`. The Nuxt layer requires core `^0.2.0` for its browser entry point. Review both archives together. After approval, release core first and update consumers to both `0.2.0` packages in one lockfile change.

### Migration

- Use Nuxt `^4.6.3` and Nuxt UI `^4.13.2`. The layer registers `@comark/vue/nuxt`. Move custom highlighting to `@comark/plugin-shiki` and rebuild snapshots with Comark 0.10.1 and Comark Content 0.7.0. Follow the [upgrade checklist](docs/comark.md#upgrade-checklist).
- Directory validation now rejects multiple overviews, missing lesson metadata, mismatched course IDs and duplicate lesson positions. Give each lesson a unique nonnegative `order`. Preserve identifiers and paths when upgrading an existing course.
- `pnpm test:e2e` runs the static playground and packed consumer suites. Use `pnpm test:playground` for the static suite alone.

### Reader and authoring

- Browser consumers can import `@happydesigns/course/reader` without loading Node path validation. The public `@happydesigns/course-nuxt/schemas` entry no longer loads Node-only schema adapters in the browser. Existing root exports and the Nuxt storage interface remain available.
- The project panel follows jumps to the end of a short lesson, including on tall screens. The optional preview now carries its own file icon mappings.
- The [standalone training app](examples/nuxt-training) validates Markdown, builds a snapshot and serves the same lesson on direct requests and client navigation. Its browser tests cover parameter changes, checkpoints, resume and completion.
