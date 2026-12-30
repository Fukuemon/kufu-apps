/**
 * 画面仕様の対象の画面と、配信物の場所。対応表（screen-map.mts）と撮影（screens.capture.ts）が読む。
 */
import { fileURLToPath } from "node:url";

import type { Page } from "@playwright/test";

/** リポジトリのルート。 */
export const ROOT = fileURLToPath(new URL("../../", import.meta.url));

/** 画面を配信する app。`dist` は `build` が出力する静的なサイトで、リポジトリのルートからの相対パス。 */
export const APP = {
  workspace: "@kufu/corporate-site",
  dist: "apps/corporate-site/dist",
} as const;

/** `data-repeat` を持つ要素の testid で、行ごとに変わる部分に入れる名前。 */
export const REPEAT_PLACEHOLDER = "categoryId";

export const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 800 },
  { name: "mobile", width: 375, height: 812 },
] as const;

type ScreenState = {
  stateId: string;
  /** 開いた後に、状態を作る操作。 */
  operate?: (page: Page) => Promise<void>;
};

type ScreenTarget = {
  id: string;
  /** 画面仕様書の、`screens.dir` からの相対パス。 */
  spec: string;
  /** 撮影で開くパス。 */
  path: string;
  /** 構成要素を読む HTML の、`APP.dist` からの相対パス。共通レイアウトは、全ての画面の HTML から読むので持たない。 */
  html?: string;
  /** 対応表の `route` に出すファイル。 */
  route: string;
  states: readonly ScreenState[];
};

const SITE = "apps/corporate-site/src";

/** 0 件の状態を作るための、どのカテゴリの名前にもメーカーの名前にも当たらない語。 */
const NO_MATCH_QUERY = "該当しない検索語";

/** 狭い画面で閉じた索引を必要なら開いたうえで、該当しない検索語を入力し 0 件表示の状態を作る。 */
const searchNoMatch = async (page: Page) => {
  const input = page.getByTestId("product-list-search");
  // constraint: 幅の狭い画面では索引が閉じているので、利用者と同じように見出しを押して開く
  if (!(await input.isVisible())) {
    await page.locator("#products-nav > summary").click();
  }
  await input.fill(NO_MATCH_QUERY);
};

export const SCREENS: readonly ScreenTarget[] = [
  {
    id: "site-layout",
    spec: "site/site-layout.md",
    // constraint: ヘッダーとフッターは全ての画面で同じなので、画像が最も小さくなる画面で撮る
    path: "/contact",
    route: `${SITE}/layouts/BaseLayout.astro`,
    states: [{ stateId: "initial" }],
  },
  {
    id: "site-home",
    spec: "site/site-home.md",
    path: "/",
    html: "index.html",
    route: `${SITE}/pages/index.astro`,
    states: [{ stateId: "initial" }],
  },
  {
    id: "site-notfound",
    spec: "site/site-notfound.md",
    path: "/not-found",
    html: "404.html",
    route: `${SITE}/pages/404.astro`,
    states: [{ stateId: "initial" }],
  },
  {
    id: "product-list",
    spec: "product/product-list.md",
    path: "/products",
    html: "products/index.html",
    route: `${SITE}/pages/products.astro`,
    states: [
      { stateId: "initial" },
      { stateId: "empty", operate: searchNoMatch },
    ],
  },
  {
    id: "contact-info",
    spec: "contact/contact-info.md",
    path: "/contact",
    html: "contact/index.html",
    route: `${SITE}/pages/contact.astro`,
    states: [{ stateId: "initial" }],
  },
];
