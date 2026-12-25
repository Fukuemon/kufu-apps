import { describe, expect, it } from "vitest";

import { companyProfileSource } from "../../../domain/source-references.js";
import { companyContent } from "./content.js";

describe("company content data", () => {
  it("records source references on all content groups", () => {
    expect(companyContent.sourceReferences).toEqual([companyProfileSource]);
  });
});
