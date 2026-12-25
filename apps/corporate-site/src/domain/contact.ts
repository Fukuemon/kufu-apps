import { companyProfileSource } from "./source-references.js";

const tel = "079-492-6465";
const fax = "079-492-6429";
const email = "fukuura@mist.ocn.ne.jp";

export const contactInfo = {
  sourceReferences: [companyProfileSource],
  tel,
  telHref: `tel:${tel.replaceAll("-", "")}`,
  fax,
  email,
  emailHref: `mailto:${email}`,
  telFax: `TEL ${tel} ／ FAX ${fax}`,
  hours: "受付時間 / 平日 9:00-18:00",
} as const;
