import { describe, expect, it } from "vitest";

import {
  companyProfileSource,
  manufacturersSource,
} from "../domain/source-references.js";
import categoryMakers from "./category-makers.json";
import productCategories from "./product-categories.json";

describe("corporate site product data", () => {
  it("keeps product categories and makers aligned as one source", () => {
    const categoryIds = new Set(
      productCategories.map((category) => category.id),
    );
    const makerCategoryIds = new Set(
      categoryMakers.map((category) => category.categoryId),
    );

    expect(productCategories).toHaveLength(18);
    expect(categoryMakers).toHaveLength(18);
    expect(makerCategoryIds).toEqual(categoryIds);
    expect(categoryMakers.flatMap((category) => category.makers).length).toBe(
      319,
    );
  });

  it("records source references on all product data", () => {
    expect(
      productCategories.every((category) =>
        category.sourceReferences.includes(companyProfileSource),
      ),
    ).toBe(true);
    expect(
      categoryMakers.every(
        (category) =>
          category.sourceReferences.includes(companyProfileSource) &&
          category.sourceReferences.includes(manufacturersSource),
      ),
    ).toBe(true);
  });
});
