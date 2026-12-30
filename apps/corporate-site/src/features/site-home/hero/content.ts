import { companyProfileSource } from "../../../domain/source-references.js";

export const heroContent = {
  sourceReferences: [companyProfileSource],
  // 見出しの改行位置は意図的。要素ごとに 1 行として描画する
  titleLines: ["機械工具の調達と、", "特注加工から現場工事まで"],
  lead: "兵庫・稲美町から、製造現場に必要な製品供給と現場改善を支えます。\n見積もりから調達、図面・現物一個からの加工相談まで、現場の困りごとに応えます。",
  imageAlt: "工場設備と加工相談のイメージ",
  mediaCaptionLines: [
    "機械工具・関連機器の調達",
    "別作加工 / 樹脂 / 板金溶接 / ゴム加工",
    "設備修繕 / 小規模工事",
  ],
  primaryCta: {
    label: "お見積り・お問い合わせ",
    href: "/contact",
  },
  secondaryCta: {
    label: "取扱製品を見る",
    href: "/products",
  },
} as const;

export const servicePillars = [
  {
    sourceReferences: [companyProfileSource],
    title: "見積もり・販売",
    lead: "機械工具・駆動部品・省力化機器から、必要な製品の見積もり・調達に対応。",
  },
  {
    sourceReferences: [companyProfileSource],
    title: "加工",
    lead: "機械加工・樹脂成型・板金溶接・ゴム加工。別作・特注品に対応。",
  },
  {
    sourceReferences: [companyProfileSource],
    title: "小規模工事",
    lead: "設備修繕から更新、交換工事等各種小規模工事にも対応。",
  },
] as const;
