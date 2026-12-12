// Keep browser consumers independent of the Markdown parser and Node path validation.
export { CourseNextCoursesSchema, refineCourseRelations, resolveNextCourses } from "./next-courses.js";
export type { CourseRelations } from "./next-courses.js";
export { courseInputOptions, createCourseInputValueSchema, courseInputStorageKey, normalizeCourseInputValue } from "./inputs.js";
export { CourseDateSchema, CourseInputSchema, CourseVersionSchema } from "./schema.js";
export type { CourseInput } from "./schema.js";
