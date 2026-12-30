import { useKV } from "nitro/kv";

// A Nitro route works for both direct SSR requests and browser navigation.
export default defineEventHandler(async () => {
  const data = await useKV("assets:server").getItem("materials/snapshot.json");
  if (!data) throw createError({ statusCode: 500, statusMessage: "Run pnpm run content to build the training snapshot" });
  return data;
});
