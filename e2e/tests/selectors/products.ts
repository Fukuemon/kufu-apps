import type { Locator, Page } from "@playwright/test";

/**
 * 索引リストのカテゴリ `<a>`。`/` と `/products` の両方にある。
 * DOM 上のアンカー数を数えるため、role ではなく CSS で拾う。
 */
export const productsCategoryLinks = (page: Page): Locator =>
  page.getByTestId("product-list-index").locator("a");

/** 索引で、読み上げの現在位置（`aria-current`）が付いたリンク。 */
export const productsCurrentIndexLinks = (page: Page): Locator =>
  page.getByTestId("product-list-index").locator('a[aria-current="location"]');

/** 索引で、現在地の強調が付いたリンク。 */
export const productsEmphasizedIndexLinks = (page: Page): Locator =>
  page.getByTestId("product-list-index").locator('a[data-current="true"]');

/**
 * カテゴリ記事 18 件。testid がカテゴリごとに違うので前方一致で拾う。
 * role では非表示要素が除かれて件数が変わる。
 */
export const productsCategoryArticles = (page: Page): Locator =>
  page.locator('article[data-testid^="product-list-category-"]');

/** カテゴリ・メーカー名で絞り込む検索入力欄を返す。 */
export const productsSearchBox = (page: Page): Locator =>
  page.getByRole("searchbox", { name: "カテゴリ・メーカー名で検索" });

/** role も testid も持たない aria-live の `<p>`。markup の変更は別 issue。 */
export const productsSearchResult = (page: Page): Locator =>
  page.locator("[data-products-result]");

/** 表示内容の確認に使う文言。 */
export const productsText = (page: Page, value: string): Locator =>
  page.getByText(value);

/**
 * 幅 1024px 未満で索引を開閉する `<summary>`。`summary` は role を持たないので文言で拾う。
 */
export const productsIndexToggle = (page: Page): Locator =>
  page.getByText("カテゴリを探す", { exact: true });

/** 最初の画面の「カテゴリ一覧を見る」。 */
export const productsHeroCategoryLink = (page: Page): Locator =>
  page.getByRole("link", { name: "カテゴリ一覧を見る" });
