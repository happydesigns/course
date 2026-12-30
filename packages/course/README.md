# @happydesigns/course

Validate technical courses in Node.js before generating a snapshot. The authoring CLI and Zod schemas work independently of Nuxt.

## Validate a course

Install the core archive in a project with Markdown lessons. The [training example](https://github.com/happydesigns/course/tree/main/examples/nuxt-training) includes an overview and two lessons.

```sh
pnpm add --save-exact ./happydesigns-course.tgz
pnpm exec course validate content/training
```

Pass one course directory at a time. Declare inputs on its overview. Give each lesson the same `courseId` and a unique nonnegative `order`. A single-file check cannot verify inherited inputs or lesson order across the course. The CLI exits with 0 for success, 1 for invalid or unreadable input and 2 for incorrect usage.

## Check an individual page

```ts
import { readFile } from "node:fs/promises";
import { validateCourseMarkdown } from "@happydesigns/course";

const filePath = "content/training/0.index.md";
const result = await validateCourseMarkdown(await readFile(filePath, "utf8"), { filePath });
if (!result.success) console.error(result.issues);
```

Use `@happydesigns/course/reader` for browser-safe input, relationship and date helpers. See the [format guide](https://github.com/happydesigns/course/blob/main/docs/course-format.md) and [archive instructions](https://github.com/happydesigns/course#try-a-complete-course).
