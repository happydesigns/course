import type { VariantRegistryInput } from "@happydesigns/nuxt-variants/schemas";

/**
 * Course capabilities shared by runtime rendering and Comark schemas.
 * Keep the registry data-only. The variants schema adapters use Node's
 * createRequire and this registry is also exported to browser consumers.
 */
export const courseVariantRegistry = {
  courseMetadata: {},
  courseInputs: {},
  courseStructure: {},
  courseNavigation: {},
  courseProgress: {},
  courseCodeStage: {},
  courseFileTree: {},
  courseReviewMarkers: {},
  course: {
    extends: [
      "courseMetadata",
      "courseInputs",
      "courseStructure",
      "courseNavigation",
      "courseProgress",
      "courseCodeStage",
      "courseFileTree",
      "courseReviewMarkers"
    ],
    config: {}
  }
} as const satisfies VariantRegistryInput;
