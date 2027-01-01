# @happydesigns/course-nuxt

Add a Markdown course reader with checkpoints, parameters and resumable progress to a Nuxt 4.7 app. Install the [paired core and layer archives](https://github.com/happydesigns/course#try-a-complete-course) together.

## Connect the reader

Extend the layer in `nuxt.config.ts`. Keep the host's Nuxt UI stylesheet and `UApp` wrapper.

```ts
export default defineNuxtConfig({
  extends: ["@happydesigns/course-nuxt"]
});
```

Supply an overview, the page selected by the route and its lessons. The [training app](https://github.com/happydesigns/course/tree/main/examples/nuxt-training) demonstrates validation, named snapshots, server rendering and direct lesson links.

```vue
<CourseReader :course="course" :page="page" :lessons="lessons" :back="{ label: 'Home', to: '/' }" />
```

## Decide what the host owns

The host owns routing, access control and snapshot delivery. The example sends every document to the browser. Keep private material out of that source. A draft label only describes metadata.

Progress defaults to browser storage. Provide a synchronous [storage adapter](https://github.com/happydesigns/course#persistence) in an ancestor for other persistence needs. Before upgrading, review the [Comark and progress checklist](https://github.com/happydesigns/course/blob/main/docs/comark.md#upgrade-checklist).

## License

The MIT license covers the Course software only. It excludes learning materials, including the bundled courses in `preview/content/courses/`, and third-party content.
