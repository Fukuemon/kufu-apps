import { expect, test } from "@playwright/test";

import { contactEmailLink, contactTelLink } from "../../selectors/contact.ts";
import { carouselArrowIncludingHidden } from "../../selectors/home.ts";
import {
  productsCategoryArticles,
  productsText,
} from "../../selectors/products.ts";

test.describe("トップ", () => {
  test.describe("JavaScript を使わない表示", () => {
    test.use({ javaScriptEnabled: false });

    test("JavaScript が無効の場合、事業内容と取扱製品と会社概要の領域が出ること", async ({
      page,
    }) => {
      await page.goto("/");

      await expect(page.getByTestId("home-section-business")).toBeVisible();
      await expect(page.getByTestId("home-section-products")).toBeVisible();
      await expect(page.getByTestId("home-section-company")).toBeVisible();
    });

    test("JavaScript が無効の場合、取扱製品カテゴリのカルーセルに、押しても動かない矢印が出ないこと", async ({
      page,
    }) => {
      await page.goto("/");
      const carousel = page.getByTestId("home-products-carousel");

      for (const name of ["前のカテゴリ", "次のカテゴリ"] as const) {
        const arrow = carouselArrowIncludingHidden(carousel, name);
        await expect(arrow).toHaveCount(1);
        await expect(arrow).toBeHidden();
      }
    });
  });
});

test.describe("取扱製品", () => {
  test.describe("JavaScript を使わない表示", () => {
    test.use({ javaScriptEnabled: false });

    test("JavaScript が無効の場合、取扱製品の一覧とカテゴリの全件が出ること", async ({
      page,
    }) => {
      await page.goto("/products");

      await expect(page.getByTestId("products-section-index")).toBeVisible();
      await expect(productsCategoryArticles(page)).toHaveCount(18);
      await expect(productsText(page, "住友重機械工業（株）")).toBeVisible();
    });

    test.describe("モバイルの幅", () => {
      test.use({ viewport: { width: 390, height: 900 } });

      test("JavaScript が無効の場合、カテゴリの索引と、先頭と末尾のカテゴリのメーカーの一覧が開いた形で出ること", async ({
        page,
      }) => {
        await page.goto("/products");

        await expect(page.getByTestId("products-category-list")).toBeVisible();
        await expect(
          page.getByTestId("products-maker-list-drive-reducers"),
        ).toBeVisible();
        await expect(
          page.getByTestId("products-maker-list-materials-bolts"),
        ).toBeVisible();
      });
    });
  });
});

test.describe("お問い合わせ", () => {
  test.describe("JavaScript を使わない表示", () => {
    test.use({ javaScriptEnabled: false });

    test("JavaScript が無効の場合、問い合わせ先とフォームの枠が出ること", async ({
      page,
    }) => {
      await page.goto("/contact");

      await expect(page.getByTestId("contact-section-info")).toBeVisible();
      await expect(page.getByTestId("contact-form-slot")).toBeVisible();
    });

    test("JavaScript が無効の場合、電話とメールのリンクの行き先が tel: と mailto: であること", async ({
      page,
    }) => {
      await page.goto("/contact");

      await expect(contactTelLink(page)).toHaveAttribute(
        "href",
        "tel:0794926465",
      );
      await expect(contactEmailLink(page)).toHaveAttribute(
        "href",
        "mailto:fukuura@mist.ocn.ne.jp",
      );
    });
  });
});
