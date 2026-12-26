import { contactInfo } from "../domain/contact.js";
import { companyProfileSource } from "../domain/source-references.js";

/** フッターの文言。社名と連絡先は domain が持つ。 */
export const footerContent = {
  sourceReferences: [companyProfileSource],
  footerSummary:
    "機械工具と関連機器の販売、各種別作加工、小規模工事。兵庫県加古郡稲美町より、製造現場の調達と加工、設備の工事を支えます。",
  tel: `TEL ${contactInfo.tel}`,
  fax: `FAX ${contactInfo.fax}`,
} as const;
