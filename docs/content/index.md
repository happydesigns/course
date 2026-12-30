---
title: Happydesigns Course
description: Write a course in Markdown, check the source and let readers resume their work in Nuxt.
---

::u-page-hero
---
headline: happydesigns
title: Course
description: Validate Markdown lessons with the standalone CLI. Add a Nuxt reader so learners can personalize examples, check their work and resume a course.
links:
  - label: Run the training app
    to: /installation
    trailingIcon: i-lucide-arrow-right
  - label: API reference
    to: /reference
    color: neutral
    variant: outline
---
::

::u-container
  :::u-page-grid
    ::::u-page-card{title="Write a lesson" description="Connect an overview, a parameter, a file and a checkpoint." icon="i-lucide-file-pen" to="/authoring"}
    ::::

    ::::u-page-card{title="Integrate the reader" description="Choose routes, serve a snapshot and keep progress across visits." icon="i-lucide-book-open" to="/reader"}
    ::::

    ::::u-page-card{title="Upgrade an existing course" description="Update both packages, rebuild content and check a returning learner." icon="i-lucide-arrow-up-circle" to="/upgrade"}
    ::::
  :::
::
