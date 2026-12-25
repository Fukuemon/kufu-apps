export const headerNavItems = [
  {
    href: "/",
    label: "トップ",
    testId: "site-layout-nav-home",
    element: "トップのページへのリンク",
    isPage: false,
  },
  {
    href: "/#business",
    label: "事業内容",
    testId: "site-layout-nav-business",
    element: "事業内容のセクションへのリンク",
    isPage: false,
  },
  {
    href: "/products",
    label: "取扱製品",
    testId: "site-layout-nav-products",
    element: "取扱製品のページへのリンク",
    isPage: true,
  },
  {
    href: "/#company",
    label: "会社概要",
    testId: "site-layout-nav-company",
    element: "会社概要のセクションへのリンク",
    isPage: false,
  },
] as const;

export const headerContactCta = {
  href: "/contact",
  label: "お問い合わせ",
  testId: "site-layout-nav-contact",
  element: "お問い合わせのページへのリンク",
} as const;

export const footerNav = {
  items: [
    { href: "/#business", label: "事業内容" },
    { href: "/products", label: "取扱製品" },
    { href: "/#company", label: "会社概要" },
    { href: "/contact", label: "お問い合わせ・お見積り" },
  ],
} as const;
