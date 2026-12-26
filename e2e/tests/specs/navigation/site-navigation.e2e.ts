import { expect, test } from "@playwright/test";

import { footerLink } from "../../selectors/home.ts";
import {
  notFoundContactLink,
  notFoundHomeLink,
  notFoundProductsLink,
} from "../../selectors/not-found.ts";

test.describe("トップ", () => {
  test.describe("ヘッダーのナビ", () => {
    test.use({ viewport: { width: 1280, height: 800 } });

    // ヘッダーとフッターに同じ文言のリンクが並び、role では一意にならないため testid で拾う
    test("デスクトップの幅で取扱製品とお問い合わせを順に押した場合、それぞれの画面が開くこと", async ({
      page,
    }) => {
      await page.goto("/");

      await page.getByTestId("site-layout-nav-products").click();
      await expect(page).toHaveURL("/products");
      await expect(page.getByTestId("product-list-catalog")).toBeVisible();

      await page.getByTestId("site-layout-nav-contact").click();
      await expect(page).toHaveURL("/contact");
      await expect(page.getByTestId("contact-info-contacts")).toBeVisible();
    });
  });

  test.describe("フッターのリンク", () => {
    test("取扱製品を押した場合、取扱製品が開くこと", async ({ page }) => {
      await page.goto("/");

      await footerLink(page, "取扱製品").click();

      await expect(page).toHaveURL("/products");
      await expect(page.getByTestId("product-list-catalog")).toBeVisible();
    });

    test("お問い合わせ・お見積りを押した場合、お問い合わせが開くこと", async ({
      page,
    }) => {
      await page.goto("/");

      await footerLink(page, "お問い合わせ・お見積り").click();

      await expect(page).toHaveURL("/contact");
      await expect(page.getByTestId("contact-info-contacts")).toBeVisible();
    });
  });

  test.describe("モバイルの幅のナビ", () => {
    test.use({ viewport: { width: 390, height: 900 } });

    test("開閉のボタンを 2 回押した場合、1 回目で開き、2 回目で閉じること", async ({
      page,
    }) => {
      const navToggle = page.getByTestId("site-layout-nav-toggle");
      const navMenu = page.getByTestId("site-layout-nav");

      await page.goto("/");
      await expect(navToggle).toHaveAttribute("aria-expanded", "false");
      await expect(navMenu).toHaveAttribute("data-open", "false");

      await navToggle.click();
      await expect(navToggle).toHaveAttribute("aria-expanded", "true");
      await expect(navMenu).toHaveAttribute("data-open", "true");

      await navToggle.click();
      await expect(navToggle).toHaveAttribute("aria-expanded", "false");
      await expect(navMenu).toHaveAttribute("data-open", "false");
    });

    test("開いたナビで取扱製品とお問い合わせを順に押した場合、それぞれの画面が開き、ナビが閉じていること", async ({
      page,
    }) => {
      const navToggle = page.getByTestId("site-layout-nav-toggle");
      const navMenu = page.getByTestId("site-layout-nav");

      await page.goto("/");

      await navToggle.click();
      await expect(navMenu).toHaveAttribute("data-open", "true");
      await page.getByTestId("site-layout-nav-products").click();
      await expect(page).toHaveURL("/products");
      await expect(page.getByTestId("product-list-catalog")).toBeVisible();
      await expect(navMenu).toHaveAttribute("data-open", "false");

      await navToggle.click();
      await expect(navMenu).toHaveAttribute("data-open", "true");
      await page.getByTestId("site-layout-nav-contact").click();
      await expect(page).toHaveURL("/contact");
      await expect(page.getByTestId("contact-info-contacts")).toBeVisible();
      await expect(navMenu).toHaveAttribute("data-open", "false");
    });
  });
});

test.describe("取扱製品", () => {
  test.describe("ヘッダーのナビ", () => {
    test.use({ viewport: { width: 1280, height: 800 } });

    test("デスクトップの幅で会社概要を押した場合、トップの会社概要のセクションへ移ること", async ({
      page,
    }) => {
      await page.goto("/products");

      const companyLink = page.getByTestId("site-layout-nav-company");
      await expect(companyLink).toHaveText("会社概要");
      await companyLink.click();

      await expect(page).toHaveURL("/#company");
      await expect(page.getByTestId("site-home-company")).toBeInViewport();
    });
  });
});

test.describe("404 ページ", () => {
  test.describe("案内のリンク", () => {
    test("トップページへ戻るを押した場合、トップが開くこと", async ({
      page,
    }) => {
      await page.goto("/does-not-exist");

      await notFoundHomeLink(page).click();

      await expect(page).toHaveURL("/");
      await expect(page.getByTestId("site-home-hero")).toBeVisible();
    });

    test("取扱製品を見るを押した場合、取扱製品が開くこと", async ({ page }) => {
      await page.goto("/does-not-exist");

      await notFoundProductsLink(page).click();

      await expect(page).toHaveURL("/products");
      await expect(page.getByTestId("product-list-catalog")).toBeVisible();
    });

    test("お問い合わせを押した場合、お問い合わせが開くこと", async ({
      page,
    }) => {
      await page.goto("/does-not-exist");

      await notFoundContactLink(page).click();

      await expect(page).toHaveURL("/contact");
      await expect(page.getByTestId("contact-info-contacts")).toBeVisible();
    });
  });
});
