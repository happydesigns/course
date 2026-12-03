# Comark integration

Course uses native Comark nodes and metadata, with no minimark envelope. The core validator parses with Comark; the reader uses MarkdownDocument. The official `@comark/vue/nuxt` module registers Markdown components and discovers Nuxt UI prose components. Only Course-specific checkpoints and code intersections are supplied explicitly.

The playground and optional Academy preview each own a Comark Content instance and standard API handler. Their filesystem sources preserve the existing Markdown files and normalized course URLs. TOC and Shiki run on the server/build side. ABAP is registered through the documented Shiki plugin language option. Course resolves explicit learner input bindings before rendering; code-token interpolation also handles placeholders split across syntax tokens.

Nuxt's nitro:build:before hook calls the public writeSnapshots API and bundles the output as Nitro server assets. withSnapshot loads those artifacts in production and retains the filesystem origin for builds and development. The standard snapshot.json endpoints are prerendered for static deployments. The reader uses the documented parser-free comark-content/runtime with a snapshot source, avoiding filesystem collisions between an overview endpoint and its child lesson endpoints. The development Nitro plugin watches source changes and closes the watcher with Nitro.

The preview normalizes filesystem watch keys to forward slashes before Comark parses them. Unstorage's filesystem driver emits native Windows separators for watch events, whereas its initial key enumeration uses normalized paths. Keeping both forms identical prevents duplicate entries, changed URLs and stale removals during development.

The published @happydesigns/ui 0.20.1 base layer still enables @nuxt/content, so that transitive dependency remains installed and loaded. Course no longer uses its renderer, collections, or query API. Removing that inherited module belongs in a coordinated UI release; this migration does not override the shared layer's modules. MDC remains a playground development dependency solely for regression comparisons against existing authoring behavior.

References: [Nuxt rendering](https://comark.dev/rendering/nuxt), [Shiki plugin](https://comark.dev/plugins/built-in/shiki), [Comark Content with Nuxt](https://content.comark.dev/integrations/nuxt), [snapshot deployment](https://content.comark.dev/deployment/with-a-snapshot).

The integration pins Comark and its Vue renderer to 0.9.2, Comark Content to 0.6.5, and Shiki to 4.6.0. Comark Content 0.6.5 requires Comark ^0.9.1. The preview keeps nested Markdown heading IDs to preserve existing lesson links. Source paths are resolved by the Nuxt configuration and passed through private runtime config, avoiding import.meta.url assumptions inside Nitro bundles.
