import { expect, test } from "@playwright/test";

import {
  contactEmailLink,
  contactFaxText,
  contactTelLink,
} from "../../selectors/contact.ts";
import {
  contactBandCtaLink,
  contactBandTelLink,
} from "../../selectors/contact-band.ts";
import { footerLink, homeCategoryLinks } from "../../selectors/home.ts";
import {
  notFoundContactLink,
  notFoundHeading,
  notFoundHomeLink,
  notFoundProductsLink,
} from "../../selectors/not-found.ts";
import {
  productsCategoryArticles,
  productsCategoryLinks,
  productsText,
} from "../../selectors/products.ts";

test.describe("トップ", () => {
  test.describe("表示", () => {
    test("開いた場合、題とヘッダーとフッターと主な領域が出ること", async ({
      page,
    }) => {
      await page.goto("/");

      await expect(page).toHaveTitle("有限会社フクウラ");
      await expect(page.getByTestId("site-layout-header")).toBeVisible();
      await expect(page.getByTestId("site-layout-footer")).toBeVisible();
      await expect(page.getByTestId("site-home-hero")).toBeVisible();
      await expect(page.getByTestId("site-home-business")).toBeVisible();
      await expect(page.getByTestId("site-home-categories")).toBeVisible();
      await expect(page.getByTestId("site-home-company")).toBeVisible();
      // 索引リストは18カテゴリを連番で全件並べる (画像カードはカルーセルで別掲)
      await expect(homeCategoryLinks(page)).toHaveCount(18);
    });

    test("開いた場合、見出しの上に、01 から始まるセクションの番号と和文のラベルだけが出ること", async ({
      page,
    }) => {
      await page.goto("/");

      await expect(page.getByTestId("site-home-consultation")).toContainText(
        /01\s*ご相談内容/,
      );
      await expect(page.getByTestId("site-home-business")).toContainText(
        /02\s*事業内容/,
      );
      await expect(page.getByTestId("site-home-categories")).toContainText(
        /03\s*取扱製品・取扱メーカー/,
      );
      const company = page.getByTestId("site-home-company");
      await expect(company).toContainText(/04\s*会社概要/);
      await expect(company).toContainText("経営理念");
      // 上の確認で描画を待ってから、外した英字のラベルが無いことを見る
      await expect(page.getByTestId("site-home-hero")).not.toContainText(
        "INDUSTRIAL SUPPLY",
      );
      await expect(page.getByTestId("site-home-hero")).not.toContainText(
        "SCROLL",
      );
      await expect(
        page.getByTestId("site-home-consultation"),
      ).not.toContainText("CONSULTATION");
      await expect(company).not.toContainText("PHILOSOPHY");
      await expect(page.getByTestId("site-layout-nav")).not.toContainText(
        "BUSINESS",
      );
      await expect(page.getByTestId("site-layout-footer")).not.toContainText(
        "SITEMAP",
      );
    });

    test("開いた場合、問い合わせの帯に、見出しと受付時間と、お問い合わせへのボタンと電話のリンクが出ること", async ({
      page,
    }) => {
      await page.goto("/");

      const band = page.getByTestId("site-home-band");
      await expect(band).toBeVisible();
      await expect(band).toContainText("お問い合わせ・お見積り");
      await expect(band).toContainText("受付時間 / 平日 9:00-18:00");
      await expect(contactBandCtaLink(band)).toHaveAttribute(
        "href",
        "/contact",
      );
      await expect(contactBandTelLink(band)).toHaveAttribute(
        "href",
        "tel:0794926465",
      );
    });
  });
});

test.describe("取扱製品", () => {
  test.describe("表示", () => {
    test("開いた場合、題と一覧とカテゴリの全件とメーカーの名前が出ること", async ({
      page,
    }) => {
      await page.goto("/products");

      await expect(page).toHaveTitle("取扱製品 | 有限会社フクウラ");
      await expect(page.getByTestId("product-list-catalog")).toBeVisible();
      await expect(productsCategoryLinks(page)).toHaveCount(18);
      await expect(productsCategoryArticles(page)).toHaveCount(18);
      await expect(productsText(page, "住友重機械工業（株）")).toBeVisible();
      await expect(productsText(page, "三菱電機（株）").first()).toBeVisible();
      // 上の確認で一覧の描画を待ってから、番号の前の英字が無いことを見る
      await expect(page.getByTestId("product-list-catalog")).not.toContainText(
        "CATEGORY",
      );
    });

    test("開いた場合、問い合わせの帯に、見出しと受付時間と、お問い合わせへのボタンと電話のリンクが出ること", async ({
      page,
    }) => {
      await page.goto("/products");

      const band = page.getByTestId("product-list-band");
      await expect(band).toBeVisible();
      await expect(band).toContainText(
        "掲載のないメーカー・型番も確認します。",
      );
      await expect(band).toContainText("受付時間 / 平日 9:00-18:00");
      await expect(contactBandCtaLink(band)).toHaveAttribute(
        "href",
        "/contact",
      );
      await expect(contactBandTelLink(band)).toHaveAttribute(
        "href",
        "tel:0794926465",
      );
    });

    test("開いた場合、フッターに、サイトマップのリンクと連絡先が出ること", async ({
      page,
    }) => {
      await page.goto("/products");

      await expect(footerLink(page, "事業内容")).toHaveAttribute(
        "href",
        "/#business",
      );
      await expect(footerLink(page, "取扱製品")).toHaveAttribute(
        "href",
        "/products",
      );
      await expect(footerLink(page, "会社概要")).toHaveAttribute(
        "href",
        "/#company",
      );
      await expect(footerLink(page, "お問い合わせ・お見積り")).toHaveAttribute(
        "href",
        "/contact",
      );
      await expect(footerLink(page, "TEL 079-492-6465")).toHaveAttribute(
        "href",
        "tel:0794926465",
      );
    });
  });
});

test.describe("お問い合わせ", () => {
  test.describe("表示", () => {
    test("開いた場合、題と問い合わせ先とフォームの枠が出ること", async ({
      page,
    }) => {
      await page.goto("/contact");

      await expect(page).toHaveTitle("お問い合わせ | 有限会社フクウラ");
      await expect(page.getByTestId("contact-info-contacts")).toBeVisible();
      await expect(contactTelLink(page)).toBeVisible();
      // FAX は操作対象ではない <p> のため、領域の内側の文言で見る
      await expect(contactFaxText(page)).toBeVisible();
      await expect(contactEmailLink(page)).toBeVisible();
      await expect(page.getByTestId("contact-info-form")).toBeVisible();
    });

    test.describe("モバイルの幅", () => {
      test.use({ viewport: { width: 390, height: 900 } });

      test("開いた場合、電話とメールのリンクの押せる高さが 44px 以上で、行き先が tel: と mailto: であること", async ({
        page,
      }) => {
        await page.goto("/contact");

        for (const [link, href] of [
          [contactTelLink(page), "tel:0794926465"],
          [contactEmailLink(page), "mailto:fukuura@mist.ocn.ne.jp"],
        ] as const) {
          await expect(link).toHaveAttribute("href", href);
          // 押せる高さは要素の状態で表せないので、描画した箱を読んで比べる
          const box = await link.boundingBox();
          expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
        }
      });
    });

    test("開いた場合、フッターに、サイトマップのリンクと連絡先が出ること", async ({
      page,
    }) => {
      await page.goto("/contact");

      await expect(footerLink(page, "事業内容")).toHaveAttribute(
        "href",
        "/#business",
      );
      await expect(footerLink(page, "取扱製品")).toHaveAttribute(
        "href",
        "/products",
      );
      await expect(footerLink(page, "会社概要")).toHaveAttribute(
        "href",
        "/#company",
      );
      await expect(footerLink(page, "お問い合わせ・お見積り")).toHaveAttribute(
        "href",
        "/contact",
      );
      await expect(footerLink(page, "TEL 079-492-6465")).toHaveAttribute(
        "href",
        "tel:0794926465",
      );
    });
  });
});

test.describe("404 ページ", () => {
  test.describe("表示", () => {
    test("存在しないパスを開いた場合、HTTP 404 で共通レイアウトと案内と各リンクが出ること", async ({
      page,
    }) => {
      const response = await page.goto("/does-not-exist");

      expect(response?.status()).toBe(404);
      await expect(page).toHaveTitle(
        "ページが見つかりません | 有限会社フクウラ",
      );
      await expect(page.getByTestId("site-layout-header")).toBeVisible();
      await expect(page.getByTestId("site-layout-footer")).toBeVisible();
      await expect(page.getByTestId("site-notfound-content")).toBeVisible();
      await expect(notFoundHeading(page)).toHaveText(
        "お探しのページは見つかりませんでした。",
      );
      await expect(page.getByTestId("site-notfound-content")).toContainText(
        "URLが変更されたか、ページが削除された可能性があります。URLをご確認のうえ、トップページまたは下記の案内よりお進みください。",
      );
      await expect(notFoundHomeLink(page)).toHaveAttribute("href", "/");
      await expect(notFoundProductsLink(page)).toHaveAttribute(
        "href",
        "/products",
      );
      await expect(notFoundContactLink(page)).toHaveAttribute(
        "href",
        "/contact",
      );
      // ヘッダーの既存ナビ項目のいずれにも現在ページ表示が付かないこと
      for (const testId of [
        "site-layout-nav-home",
        "site-layout-nav-business",
        "site-layout-nav-products",
        "site-layout-nav-company",
      ] as const) {
        await expect(page.getByTestId(testId)).not.toHaveAttribute(
          "aria-current",
          "page",
        );
      }
    });

    test("深い階層の存在しないパスを開いた場合、HTTP 404 で案内が出ること", async ({
      page,
    }) => {
      const response = await page.goto("/unknown/nested?foo=bar");

      expect(response?.status()).toBe(404);
      await expect(page.getByTestId("site-notfound-content")).toBeVisible();
      await expect(notFoundHeading(page)).toHaveText(
        "お探しのページは見つかりませんでした。",
      );
    });

    test.describe("デスクトップの幅", () => {
      test.use({ viewport: { width: 1280, height: 800 } });

      test("開いた場合、横方向のオーバーフローが無いこと", async ({ page }) => {
        await page.goto("/does-not-exist");
        await expect(page.getByTestId("site-notfound-content")).toBeVisible();

        const hasOverflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth >
            document.documentElement.clientWidth,
        );
        expect(hasOverflow).toBe(false);
      });
    });

    test.describe("狭いモバイルの幅（320px）", () => {
      test.use({ viewport: { width: 320, height: 900 } });

      test("開いた場合、横方向のオーバーフローが無いこと", async ({ page }) => {
        await page.goto("/does-not-exist");
        await expect(page.getByTestId("site-notfound-content")).toBeVisible();

        const hasOverflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth >
            document.documentElement.clientWidth,
        );
        expect(hasOverflow).toBe(false);
      });
    });

    test.describe("モバイルの幅", () => {
      test.use({ viewport: { width: 390, height: 900 } });

      test("開いた場合、案内リンクの押せる高さが 44px 以上で、横方向のオーバーフローが無いこと", async ({
        page,
      }) => {
        await page.goto("/does-not-exist");

        for (const link of [
          notFoundHomeLink(page),
          notFoundProductsLink(page),
          notFoundContactLink(page),
        ]) {
          await expect(link).toBeVisible();
          // 押せる高さは要素の状態で表せないので、描画した箱を読んで比べる
          const box = await link.boundingBox();
          expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
        }

        const hasOverflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth >
            document.documentElement.clientWidth,
        );
        expect(hasOverflow).toBe(false);
      });
    });
  });
});
