export default defineAppConfig({
  docus: { locale: "en" },
  header: { title: "happydesigns/course" },
  seo: {
    title: "Happydesigns Course",
    description: "Write technical lessons in Markdown and add a resumable reader to Nuxt."
  },
  // A direct edit link would invite changes to the generated reference.
  github: false,
  socials: { github: "https://github.com/happydesigns/course" }
});
