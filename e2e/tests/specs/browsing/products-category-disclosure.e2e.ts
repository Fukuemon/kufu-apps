import { expect, test } from "@playwright/test";

import {
  productsCurrentIndexLinks,
  productsEmphasizedIndexLinks,
  productsHeroCategoryLink,
  productsIndexToggle,
  productsSearchBox,
  productsSearchResult,
} from "../../selectors/products.ts";

test.describe("取扱製品", () => {
  test.describe("モバイルの幅の索引と一覧の開閉", () => {
    test.use({ viewport: { width: 390, height: 900 } });

    test("開いた場合、カテゴリの索引と、先頭と末尾のカテゴリのメーカーの一覧が閉じていること", async ({
      page,
    }) => {
      await page.goto("/products");

      await expect(
        page.getByTestId("product-list-category-drive-reducers"),
      ).toBeVisible();
      await expect(page.getByTestId("product-list-index")).toBeHidden();
      await expect(
        page.getByTestId("product-list-makers-drive-reducers"),
      ).toBeHidden();
      await expect(
        page.getByTestId("product-list-makers-materials-bolts"),
      ).toBeHidden();
    });

    test("検索の語を付けた URL で開いた場合、索引が開いて語と件数が見え、当たったカテゴリが開いていること", async ({
      page,
    }) => {
      await page.goto(`/products?q=${encodeURIComponent("住友重機械工業")}`);

      await expect(productsSearchBox(page)).toBeVisible();
      await expect(productsSearchBox(page)).toHaveValue("住友重機械工業");
      await expect(productsSearchResult(page)).toContainText(
        "件のカテゴリが一致",
      );
      await expect(
        page.getByTestId("product-list-makers-drive-reducers"),
      ).toBeVisible();
    });

    test("カテゴリを指す URL で開いた場合、そのカテゴリだけが開き、画面に入っていること", async ({
      page,
    }) => {
      await page.goto("/products#fans-blowers-industrial");

      await expect(
        page.getByTestId("product-list-makers-fans-blowers-industrial"),
      ).toBeVisible();
      await expect(
        page.getByTestId("product-list-category-fans-blowers-industrial"),
      ).toBeInViewport();
      await expect(page.getByTestId("product-list-index")).toBeHidden();
      await expect(
        page.getByTestId("product-list-makers-drive-reducers"),
      ).toBeHidden();
    });

    test("最初の画面のカテゴリ一覧を見るを押した場合、閉じた索引の見出しへ移り、読み直しても索引は閉じたままであること", async ({
      page,
    }) => {
      await page.goto("/products");

      await productsHeroCategoryLink(page).click();

      await expect(page).toHaveURL((url) => url.hash === "#products-nav");
      await expect(productsIndexToggle(page)).toBeInViewport();
      await expect(page.getByTestId("product-list-index")).toBeHidden();

      await page.reload();

      await expect(productsIndexToggle(page)).toBeInViewport();
      await expect(page.getByTestId("product-list-index")).toBeHidden();
    });

    test("閉じて始めた後にデスクトップの幅へ広げた場合、カテゴリの索引が出ること", async ({
      page,
    }) => {
      await page.goto("/products");
      await expect(page.getByTestId("product-list-index")).toBeHidden();

      await page.setViewportSize({ width: 1280, height: 800 });

      await expect(page.getByTestId("product-list-index")).toBeVisible();
    });
  });

  test.describe("デスクトップの幅の索引と一覧の開閉", () => {
    test.use({ viewport: { width: 1280, height: 800 } });

    test("開いた場合、カテゴリの索引と、先頭と末尾のカテゴリのメーカーの一覧が開いていること", async ({
      page,
    }) => {
      await page.goto("/products");

      await expect(page.getByTestId("product-list-index")).toBeVisible();
      await expect(
        page.getByTestId("product-list-makers-drive-reducers"),
      ).toBeVisible();
      await expect(
        page.getByTestId("product-list-makers-materials-bolts"),
      ).toBeVisible();
    });

    test("検索を 0 件にした場合は索引に現在位置が無く、解除した場合は強調のある項目が現在位置に戻ること", async ({
      page,
    }) => {
      await page.goto("/products#fans-blowers-industrial");
      await expect(productsCurrentIndexLinks(page)).toHaveCount(1);

      await productsSearchBox(page).fill("zzzz");

      await expect(productsCurrentIndexLinks(page)).toHaveCount(0);
      await expect(productsEmphasizedIndexLinks(page)).toHaveCount(1);

      await productsSearchBox(page).fill("");

      await expect(productsCurrentIndexLinks(page)).toHaveCount(1);
      await expect(productsCurrentIndexLinks(page)).toHaveAttribute(
        "data-current",
        "true",
      );
    });

    test("最初の画面のカテゴリ一覧を見るを押した場合、カテゴリの索引の検索が画面に入っていること", async ({
      page,
    }) => {
      await page.goto("/products");
      await expect(productsSearchBox(page)).not.toBeInViewport();

      await productsHeroCategoryLink(page).click();

      await expect(productsSearchBox(page)).toBeInViewport();
    });
  });
});
