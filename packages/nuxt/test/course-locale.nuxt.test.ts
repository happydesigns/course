import { describe, expect, it } from "vitest";
import { defineComponent, h, nextTick, reactive, ref } from "vue";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import UApp from "@nuxt/ui/components/App.vue";
import { de, en, fr } from "@nuxt/ui/locale";
import layerConfig from "../app/app.config";
import CourseCheckpoint from "../app/components/CourseCheckpoint.vue";
import CoursePageOutline from "../app/components/CoursePageOutline.vue";
import CourseParameters from "../app/components/CourseParameters.vue";
import CourseReaderHeader from "../app/components/CourseReaderHeader.vue";
import type { CoursePage } from "../app/types/course";

describe("course language", () => {
  it("localizes undated overviews and checkpoints while preserving explicit labels", async () => {
    const locale = ref(en);
    const course = reactive<CoursePage>({ title: "Demo", description: "Example", path: "/demo", meta: {}, nodes: [] });
    const metadata = layerConfig.variants.courseMetadata.config.courseMetadata;
    const override = ref(false);
    const wrapper = await mountSuspended(defineComponent({
      setup: () => () => h(UApp, { locale: locale.value }, () => [
        h(CourseReaderHeader, {
          course, page: course, lessons: [], currentLessonIndex: -1, isLesson: false,
          breadcrumbItems: [], currentBreadcrumb: { label: course.title, to: course.path },
          pageAnchorLinks: [], inputs: [], inputValues: {},
          ...(override.value ? { draftLabel: "In Bearbeitung" } : metadata)
        }),
        h(CourseCheckpoint, { id: "default" }),
        h(CourseCheckpoint, { id: "custom", title: "My milestone" })
      ])
    }), {
      global: { stubs: ["HBreadcrumbs", "CourseReaderNavigation", "CoursePageOutline", "CourseParameters"] }
    });
    try {
      expect(wrapper.text()).toContain("Draft");
      expect(wrapper.get("#checkpoint-default").text()).toContain("Checkpoint");
      locale.value = de;
      await nextTick();
      expect.soft(wrapper.text()).toContain("Entwurf");
      expect.soft(wrapper.get("#checkpoint-default").text()).toContain("Kontrollpunkt");
      expect(wrapper.get("#checkpoint-custom").text()).toContain("My milestone");
      override.value = true;
      await nextTick();
      expect(wrapper.text()).toContain("In Bearbeitung");
      course.date = "2026-12-15";
      await nextTick();
      expect(wrapper.get("time").attributes("datetime")).toBe(course.date);
      expect(wrapper.text()).not.toContain("In Bearbeitung");
    } finally {
      wrapper.unmount();
    }
  });

  it("follows UApp language changes and falls back to English", async () => {
    const locale = ref(en);
    const wrapper = await mountSuspended(defineComponent({
      setup: () => () => h(UApp, { locale: locale.value }, () => [
        h(CoursePageOutline, { links: [{ label: "First", to: "#first", step: 1 }] }),
        h(CourseParameters, { inputs: [{ id: "name", label: "Name" }], values: {} })
      ])
    }));
    try {
      expect(wrapper.text()).toContain("On this step");
      expect(wrapper.text()).toContain("Course parameters");
      locale.value = de;
      await nextTick();
      expect(wrapper.text()).toContain("In dieser Lektion");
      expect(wrapper.text()).toContain("Kursparameter");
      expect(wrapper.text()).not.toContain("Course parameters");
      locale.value = fr;
      await nextTick();
      expect(wrapper.text()).toContain("On this step");
    } finally {
      wrapper.unmount();
    }
  });
});
