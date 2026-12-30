import { describe, expect, it } from "vitest";

import { companyProfileSource } from "../../../domain/source-references.js";
import { businessContent } from "./content.js";

describe("business content data", () => {
  it("records source references on all content groups", () => {
    expect(
      businessContent.sourceReferences.every(
        (source) => source === companyProfileSource,
      ),
    ).toBe(true);
  });
});
