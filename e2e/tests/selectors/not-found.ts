import type { Locator, Page } from "@playwright/test";

/** 404 ページの案内領域を返す。 */
const notFoundSection = (page: Page): Locator =>
  page.getByTestId("site-notfound-content");

/** 404 ページの見出し（h1）を返す。 */
export const notFoundHeading = (page: Page): Locator =>
  notFoundSection(page).getByRole("heading", { level: 1 });

/** 404 ページのトップページへ戻るリンクを返す。 */
export const notFoundHomeLink = (page: Page): Locator =>
  notFoundSection(page).getByRole("link", { name: "トップページへ戻る" });

/** 404 ページの取扱製品を見るリンクを返す。 */
export const notFoundProductsLink = (page: Page): Locator =>
  notFoundSection(page).getByRole("link", { name: "取扱製品を見る" });

/** 404 ページのお問い合わせへのリンクを返す。 */
export const notFoundContactLink = (page: Page): Locator =>
  notFoundSection(page).getByRole("link", { name: "お問い合わせ" });
