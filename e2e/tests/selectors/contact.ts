import type { Locator, Page } from "@playwright/test";

/** 連絡先情報のセクション要素を返す。 */
const contactInfoSection = (page: Page): Locator =>
  page.getByTestId("contact-info-contacts");

/** 連絡先セクション内の電話番号リンクを返す。`<a>` の操作対象なので role で拾う。 */
export const contactTelLink = (page: Page): Locator =>
  contactInfoSection(page).getByRole("link", { name: "079-492-6465" });

/** 連絡先セクション内のメールアドレスリンクを返す。`<a>` の操作対象なので role で拾う。 */
export const contactEmailLink = (page: Page): Locator =>
  contactInfoSection(page).getByRole("link", {
    name: "fukuura@mist.ocn.ne.jp",
  });

/** 連絡先セクション内の FAX 番号テキストを返す。`<p>` 要素のため文言で見る。 */
export const contactFaxText = (page: Page): Locator =>
  contactInfoSection(page).getByText("079-492-6429");
