import { describe, expect, it } from "vitest";

import { companyProfileSource } from "../../../domain/source-references.js";
import { heroContent, servicePillars } from "./content.js";

describe("hero content data", () => {
  it("records source references on all content groups", () => {
    const singletonSources = [heroContent, ...servicePillars].flatMap(
      (content) => content.sourceReferences,
    );

    expect(
      singletonSources.every((source) => source === companyProfileSource),
    ).toBe(true);
  });
});
