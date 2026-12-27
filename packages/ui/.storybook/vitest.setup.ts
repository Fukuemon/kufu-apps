import { screenshot } from "@storycap-testrun/browser";
import { afterEach, beforeEach } from "vitest";
import { commands, page } from "vitest/browser";
import { STORY_RENDERED } from "storybook/internal/core-events";
import { addons } from "storybook/preview-api";

/**
 * 引数なしの非同期ブラウザコマンドかを判定する。
 * @param value - 確認する値
 * @returns 関数として呼び出せるなら true
 */
function isAsyncVoidCommand(value: unknown): value is () => Promise<void> {
  return typeof value === "function";
}

/**
 * `vitest.config.ts` で登録した `resetPointer` コマンドを実行する。
 * `vitest/browser` の `BrowserCommands` 拡張は型付き lint で複数インスタンス間に伝播しないため、
 * 実行時の型ガードを通して呼び出す。
 */
async function resetPointer(): Promise<void> {
  const fn: unknown = Reflect.get(commands, "resetPointer");
  if (!isAsyncVoidCommand(fn)) {
    throw new Error("ブラウザコマンド resetPointer が登録されていない");
  }
  await fn();
}

// 撮影時だけ当てる。スクロールバーは表示の有無が撮影ごとに揺れ、キャレットは点滅する。
// どちらも画像の端で差分になり、許容 diff 0 と両立しない (実測)。
// Vitest の tester ページは body に min-height: 100vh を付けるため、0 に戻して
// body.screenshot の高さを story の内容に一致させる。
const VRT_STYLE = `
  html { scrollbar-width: none; }
  ::-webkit-scrollbar { display: none; }
  body { min-height: 0; }
  * { caret-color: transparent !important; }
`;

const setViewport = page.viewport.bind(page);
/**
 * `@storybook/addon-vitest` 10.6 が story ごとに呼ぶ 1200x900 を上書きし、
 * 撮影幅 1280px・高さ 2000px（全 story の内容より大きく取り、分割連結せずに body を 1 回で撮る）を保つ。
 * vitest.config.ts の viewport とそろえる。描画側の幅を決めるのはこちらである。
 */
page.viewport = () => setViewport(1280, 2000);

// storybook-addon-pseudo-states は、hover と押下の見た目を、#storybook-root に付けるクラスと、
// STORY_RENDERED のイベントで書き換えるスタイルシートで出す。Vitest の描画には、どちらも無い (実測)。
// body をクラスの付け先にし、story を描く前にイベントを送って、スタイルシートを書き換えさせる。
document.body.id = "storybook-root";

beforeEach(async () => {
  await page.viewport(1280, 2000);
  await resetPointer();
  addons.getChannel().emit(STORY_RENDERED);

  if (!document.getElementById("vrt-style")) {
    const style = document.createElement("style");
    style.id = "vrt-style";
    style.textContent = VRT_STYLE;
    document.head.append(style);
  }
});

afterEach(async (context) => {
  await screenshot(page, context);
});
