export default defineNuxtConfig({
  extends: ["@happydesigns/course-nuxt"],
  compatibilityDate: "2026-08-10",
  css: ["~/assets/css/main.css"],
  icon: {
    fallbackToApi: false,
    clientBundle: { scan: true, icons: ["vscode-icons:file-type-html"] }
  },
  devtools: { enabled: false }
});
