import { join } from "node:path";

import { screenshot } from "@storycap-testrun/node";
import { getStoryContext, type TestRunnerConfig } from "@storybook/test-runner";

// story 側 VRT の撮影 (@kufu/corporate-site)。比較は root の reg-cli が行う。
// Astro の Storybook は addon-vitest (Vite の公式 renderer 限定) に載らないため test-runner を使う。

// 幅は実サイトの desktop と揃える。高さは最小にし、fullPage に内容まで伸ばさせる。
// 高さを viewport から算出する story は parameters.vrt.viewport で上書きする。
const DEFAULT_VIEWPORT = { width: 1280, height: 10 };

// 撮影時だけ当てる。スクロールバーは表示の有無が撮影ごとに揺れ、キャレットは点滅する。
// どちらも画像の端で差分になり、許容 diff 0 と両立しない (実測)。
const VRT_STYLE = `
  html { scrollbar-width: none; }
  ::-webkit-scrollbar { display: none; }
  * { caret-color: transparent !important; }
`;

/**
 * `parameters.vrt.viewport` から撮影用の幅と高さ（px）を読む。
 * 未指定なら `DEFAULT_VIEWPORT` を返し、形が不正なら例外を投げる。
 */
function readViewport(vrt: unknown): { width: number; height: number } {
  if (typeof vrt !== "object" || vrt === null || !("viewport" in vrt)) {
    return DEFAULT_VIEWPORT;
  }
  const { viewport } = vrt;
  if (viewport === undefined || viewport === null) return DEFAULT_VIEWPORT;
  if (
    typeof viewport === "object" &&
    "width" in viewport &&
    typeof viewport.width === "number" &&
    "height" in viewport &&
    typeof viewport.height === "number"
  ) {
    return { width: viewport.width, height: viewport.height };
  }
  throw new Error(
    `parameters.vrt.viewport は { width: number, height: number } にする: ${JSON.stringify(viewport)}`,
  );
}

const config: TestRunnerConfig = {
  /** story の描画前に viewport を合わせ、動きを減らす設定と VRT 用のスタイルを適用する。 */
  async preVisit(page, context) {
    const story = await getStoryContext(page, context);
    await page.setViewportSize(readViewport(story.parameters["vrt"]));

    // reveal (IntersectionObserver) の動きを、既存実装が持つ
    // prefers-reduced-motion の分岐で止める。動きが残ると撮影の安定判定が終わらない。
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addStyleTag({ content: VRT_STYLE });
  },
  /** 描画後の story のスクリーンショットを `.vrt/actual/corporate-site` へ保存する。 */
  async postVisit(page, context) {
    await screenshot(page, context, {
      output: {
        dir: join(import.meta.dirname, "../../../.vrt/actual/corporate-site"),
        file: "[id].png",
      },
    });
  },
};

export default config;
