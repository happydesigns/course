export default defineNuxtConfig({
  extends: [
    "github:happydesigns/brand#1dfc8041ccaa17f242d0ab89d08a174987fe048d",
    "docus"
  ],
  compatibilityDate: "2026-08-10",
  site: { name: "happydesigns/course", url: process.env.NUXT_SITE_URL || "http://localhost:3000" },
  devtools: { enabled: false },
  icon: {
    fallbackToApi: false,
    clientBundle: {
      icons: [
        "vscode-icons:file-type-markdown",
        "vscode-icons:file-type-nuxt",
        "vscode-icons:file-type-typescript",
        "vscode-icons:file-type-vue"
      ]
    }
  },
  fonts: {
    provider: "local",
    local: { packages: ["@fontsource/bricolage-grotesque", "@fontsource/geist-mono"] },
    families: [
      { name: "Bricolage Grotesque", provider: "local", global: true },
      { name: "Geist Mono", provider: "local", global: true }
    ],
    defaults: { weights: [400, 500, 600, 700], styles: ["normal"], subsets: ["latin"] }
  },
  docus: { assistant: { enabled: false } },
  mcp: { enabled: false },
  nitro: { prerender: { failOnError: true } }
});
