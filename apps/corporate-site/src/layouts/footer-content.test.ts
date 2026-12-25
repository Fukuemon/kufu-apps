import { describe, expect, it } from "vitest";

import { companyProfileSource } from "../domain/source-references.js";
import { footerContent } from "./footer-content.js";

describe("footer content data", () => {
  it("records source references on all content groups", () => {
    expect(footerContent.sourceReferences).toEqual([companyProfileSource]);
  });
});
