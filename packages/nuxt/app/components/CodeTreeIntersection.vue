<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useCourseCodeState } from "../composables/useCourseCodeState";

const props = defineProps<{ default?: boolean; stepIndex?: number }>();
const target = ref<HTMLElement | null>(null);
const state = useCourseCodeState();

onMounted(() => {
  watch([() => props.stepIndex, () => props.default, target], ([index, initial, element], _, onCleanup) => {
    if (!state || index === undefined || (!initial && !element)) return;
    onCleanup(state.trackStep(index, initial ? null : element));
  }, { immediate: true, flush: "post" });
});
</script>

<template>
  <div v-if="!props.default" ref="target" data-course-code-step>
    <slot />
  </div>
</template>
