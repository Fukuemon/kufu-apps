import { companyProfile } from "../../domain/company.js";

export const notFoundPageContent = {
  meta: {
    title: `ページが見つかりません | ${companyProfile.name}`,
    description:
      "お探しのページは見つかりませんでした。URLをご確認のうえ、トップページまたは各ページよりお進みください。",
  },
  code: "404",
  title: "お探しのページは見つかりませんでした。",
  lead: "URLが変更されたか、ページが削除された可能性があります。URLをご確認のうえ、トップページまたは下記の案内よりお進みください。",
  primaryLink: {
    label: "トップページへ戻る",
    href: "/",
  },
  secondaryLinks: [
    {
      label: "取扱製品を見る",
      href: "/products",
      element: "取扱製品を見るリンク",
      testId: "site-notfound-products",
    },
    {
      label: "お問い合わせ",
      href: "/contact",
      element: "お問い合わせへのリンク",
      testId: "site-notfound-contact",
    },
  ],
} as const;
