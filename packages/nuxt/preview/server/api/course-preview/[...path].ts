import { defineEventHandler, useRuntimeConfig } from "nuxt/server";
import { previewContent } from "../../utils/course-content";

export default defineEventHandler(event => {
  // Nitro 3 keeps the deployment prefix in the request. Comark routes from /api.
  const url = new URL(event.req.url);
  const base = useRuntimeConfig().app.baseURL.replace(/\/$/, "");
  if (base && url.pathname.startsWith(base + "/")) url.pathname = url.pathname.slice(base.length);
  return previewContent.handler(new Request(url, event.req));
});
