import { contactInfo } from "../domain/contact.js";

/** 問い合わせの帯の、ページによらない文言。見出しとリードは、帯を置くページが渡す。 */
export const contactBandContent = {
  cta: { label: "お見積り・お問い合わせ", href: "/contact" },
  telLabel: "TEL",
  hours: `受付時間 / ${contactInfo.hours}`,
} as const;
