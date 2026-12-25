import type { Locator } from "@playwright/test";

/** 問い合わせ帯の中のお問い合わせページへの導線リンクを返す。最初の画面のボタンと名前が重なるため帯の領域を起点にする。 */
export const contactBandCtaLink = (band: Locator): Locator =>
  band.getByRole("link", { name: "お見積り・お問い合わせ" });

/** 問い合わせ帯の中の電話番号リンクを返す。フッターの電話リンクと名前が重なるため帯の領域を起点にする。 */
export const contactBandTelLink = (band: Locator): Locator =>
  band.getByRole("link", { name: "079-492-6465" });
