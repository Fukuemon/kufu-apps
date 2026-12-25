import { describe, expect, it } from "vitest";

import { companyProfile } from "./company.js";
import { contactInfo } from "./contact.js";
import { companyProfileSource } from "./source-references.js";

describe("corporate site business facts", () => {
  it("records source references on company and contact facts", () => {
    const singletonSources = [companyProfile, contactInfo].flatMap(
      (content) => content.sourceReferences,
    );

    expect(
      singletonSources.every((source) => source === companyProfileSource),
    ).toBe(true);
  });
});
