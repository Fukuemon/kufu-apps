import { contactInfo } from "../domain/contact.js";

export const contactPageContent = {
  breadcrumb: { home: "トップ", current: "お問い合わせ" },
  title: "お問い合わせ・お見積り",
  lead: "製品のお見積り、加工のご相談、掲載のないメーカー・製品のお取り寄せまで。お電話・FAX・メール・フォームよりお気軽にご連絡ください。",
  infoLabels: {
    tel: "Tel",
    fax: "Fax",
    email: "E-mail",
    address: "所在地",
  },
  notice: {
    hours: contactInfo.hours,
    estimate:
      "お見積りはお電話・FAX・メールでも承ります。図面がある場合はメール添付いただくとスムーズです。",
  },
} as const;

/** 問い合わせの帯の、ページによらない文言。見出しとリードは、帯を置くページが渡す。 */
export const contactBandContent = {
  cta: { label: "お見積り・お問い合わせ", href: "/contact" },
  telLabel: "TEL",
  hours: contactInfo.hours,
} as const;
