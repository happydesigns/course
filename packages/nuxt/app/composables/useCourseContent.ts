import { createContent, DEFAULT_CONTENT_NAME } from "comark-content/runtime";
import snapshot from "comark-content/sources/snapshot";
import { toCoursePage } from "../utils/course-page";

/** A named snapshot must use the same instance name as its producer. */
export function useCourseContent(basePath = "/api/content", name = DEFAULT_CONTENT_NAME) {
  const requestFetch = useRequestFetch();
  const content = createContent(name, {
    source: snapshot(() => requestFetch(basePath + "/snapshot.json"))
  });
  return {
    async all() {
      const entries = await content.list();
      return Promise.all(entries.map(async entry => {
        const file = await content.get(entry.path);
        if (!file) throw new Error("Course document missing: " + entry.path);
        return toCoursePage(file);
      }));
    }
  };
}
