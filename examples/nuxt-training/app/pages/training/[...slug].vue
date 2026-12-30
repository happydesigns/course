<script setup lang="ts">
definePageMeta({ key: route => route.path });
const path = normalizeCourseRoutePath(useRoute().path);
const content = useCourseContent("/api/materials", "materials");
const { data, error } = await useAsyncData("training", content.all);
if (error.value) throw error.value;

const course = data.value?.find(item => item.pageType === "course");
const page = data.value?.find(item => item.path === path && item.courseId === course?.courseId);
if (!course || !page) {
  throw createError({ statusCode: 404, statusMessage: "Training page not found" });
}
const lessons = data.value?.filter(item => item.pageType === "lesson" && item.courseId === course.courseId);
useSeoMeta({ title: page.title, description: page.description });
</script>

<template>
  <CourseReader :course="course" :page="page" :lessons="lessons" :back="{ label: 'Home', to: '/' }" />
</template>
