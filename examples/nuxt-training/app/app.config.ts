export default defineAppConfig({
  variants: {
    courseProgress: {
      config: { courseProgress: { storagePrefix: "training-progress" } }
    }
  }
});
