import { describe, expect, it } from "vitest";

import { companyProfileSource } from "../../domain/source-references.js";
import { businessContent } from "./business/content.js";
import { heroContent } from "./hero/content.js";
import { servicePillars } from "./hero/services.js";

describe("corporate site content data", () => {
  it("records source references on all content groups", () => {
    const singletonSources = [
      heroContent,
      businessContent,
      ...servicePillars,
    ].flatMap((content) => content.sourceReferences);

    expect(
      singletonSources.every((source) => source === companyProfileSource),
    ).toBe(true);
  });
});
