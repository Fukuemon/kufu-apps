import { companyProfileSource } from "./source-references.js";

const postalCode = "〒675-1114";
const streetAddress = "兵庫県加古郡稲美町国安973番地の10";

export const companyProfile = {
  sourceReferences: [companyProfileSource],
  name: "有限会社フクウラ",
  nameRoman: "FUKUURA",
  postalCode,
  streetAddress,
  founded: "1996年（平成8年）6月",
  capital: "300万円",
  representative: "代表取締役 福浦 崇志",
  address: `${postalCode} ${streetAddress}`,
  philosophy: "「創意」と「誠意」で真心奉仕",
  representativeName: "福浦 崇志",
  representativeTitle: "代表取締役",
} as const;
