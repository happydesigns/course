import type { InjectionKey, Ref } from "vue";
import { inject, provide, watch } from "vue";

export interface CourseCodeState {
  inputsReady: Ref<boolean>;
  activate: (stepIndex: number) => void;
  resetProgression: () => void;
  trackStep: (index: number, element: HTMLElement | null) => () => void;
}

const courseCodeStateKey: InjectionKey<CourseCodeState> = Symbol("course-code-state");

export function provideCourseCodeState(state: Omit<CourseCodeState, "trackStep">): void {
  // A jump can skip an intersection observer's entire activation band. Measure the
  // final position once per frame for this reader, including after layout changes.
  const targets = new Map<number, HTMLElement | null>();
  let frame: number | undefined;
  let observer: ResizeObserver | undefined;
  let current: number | undefined;

  function update() {
    frame = undefined;
    const height = window.innerHeight;
    const atEnd = window.scrollY + height >= document.documentElement.scrollHeight - 1;
    // A short final step may never reach the middle of a tall viewport.
    const limit = atEnd ? height : height / 2;
    let next: number | undefined;
    for (const [index, target] of targets) {
      if (next !== undefined && index < next) continue;
      if (!target || target.getBoundingClientRect().top <= limit) next = index;
    }
    if (next === current) return;
    current = next;
    if (next === undefined) state.resetProgression();
    else state.activate(next);
  }

  function schedule() {
    if (targets.size && state.inputsReady.value && frame === undefined) frame = requestAnimationFrame(update);
  }

  function trackStep(index: number, element: HTMLElement | null) {
    if (!targets.size) {
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      observer = new ResizeObserver(schedule);
      observer.observe(document.documentElement);
    }
    targets.set(index, element);
    schedule();
    return () => {
      if (targets.get(index) !== element) return;
      targets.delete(index);
      if (targets.size) return schedule();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
      current = undefined;
    };
  }

  watch(state.inputsReady, schedule, { flush: "post" });
  provide(courseCodeStateKey, { ...state, trackStep });
}

export function useCourseCodeState(): CourseCodeState | undefined {
  return inject(courseCodeStateKey, undefined);
}
