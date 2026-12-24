/**
 * 画面仕様の PNG、番号付きの PNG、座標（.bounds.json）を、ビルドしたサイトから撮る。
 * 構成要素の表を先に生成してから流す（ルートの `pnpm screens`）。
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Page } from "@playwright/test";

import {
  captureScreenSnapshot,
  findAbsentElements,
  parseElementsFromScreenMarkdown,
} from "./helpers/capture-screen-snapshots.mts";
import { readScreens, requireString } from "./screens-config.mts";
import { ROOT, SCREENS, VIEWPORTS } from "./targets.mts";

const config = readScreens(ROOT);
const dir = requireString(config, "dir");
const specsDir = join(ROOT, dir);
const snapshotsDir = join(
  ROOT,
  config.has("snapshots_dir")
    ? requireString(config, "snapshots_dir")
    : `${dir}/_snapshots`,
);

/** 画面の幅の段階に応じた処理（IntersectionObserver など）が反映されるまで、2 フレーム待つ。 */
const nextFrames = (page: Page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      }),
  );

const MAX_RESIZES = 5;

/**
 * 画面の高さを、ページの高さが変わらなくなるまで伸ばし、その高さを返す。
 *
 * @throws ページの高さが MAX_RESIZES 回伸ばしても変わり続けるとき
 */
async function fitViewportToPage(
  page: Page,
  viewport: { width: number; height: number },
): Promise<number> {
  const heights = [viewport.height];
  // constraint: 画面の高さに合わせて伸びる要素（vh の指定）があると、画面を伸ばした後にページがさらに高くなるので、測り直す
  for (let resizes = 0; ; resizes += 1) {
    const height = await page.evaluate(() => {
      window.scrollTo(0, 0);
      return document.documentElement.scrollHeight;
    });
    if (height === heights.at(-1)) return height;
    if (resizes === MAX_RESIZES) {
      throw new Error(
        `ページの高さが ${MAX_RESIZES} 回伸ばしても変わり続ける（幅 ${viewport.width}px、測った高さ ${[...heights, height].join(" → ")}）`,
      );
    }
    heights.push(height);
    await page.setViewportSize({ width: viewport.width, height });
    await page.waitForLoadState("networkidle");
    await nextFrames(page);
  }
}

test.beforeEach(async ({ page, baseURL }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  // constraint: 外部の埋め込み（地図）は撮るたびに変わるので、取得を止める。カテゴリの写真は URL が固定の外部の画像なので通す
  await page.route(
    (url) => url.origin !== new URL(baseURL ?? "").origin,
    (route) =>
      route.request().resourceType() === "image"
        ? route.continue()
        : route.abort(),
  );
});

for (const screen of SCREENS) {
  test(screen.id, async ({ page }) => {
    const markdownPath = join(specsDir, screen.spec);
    const elements = parseElementsFromScreenMarkdown(
      readFileSync(markdownPath, "utf8"),
    );
    const captured = new Set<string>();

    for (const state of screen.states) {
      for (const viewport of VIEWPORTS) {
        await page.setViewportSize(viewport);
        await page.goto(screen.path, { waitUntil: "networkidle" });
        await state.operate?.(page);
        await page.evaluate(() => document.fonts.ready);
        const height = await fitViewportToPage(page, viewport).catch(
          (error: unknown) => {
            throw new Error(
              `${screen.id} の状態 ${state.stateId}（${viewport.name}）を撮らなかった`,
              { cause: error },
            );
          },
        );

        const shot = await captureScreenSnapshot(page, {
          screenId: screen.id,
          stateId: state.stateId,
          viewport: { ...viewport, height },
          snapshotsDir,
          markdownPath,
          absent: await findAbsentElements(page, elements, "screen"),
          marked: true,
        });
        for (const name of Object.keys(shot.bounds)) captured.add(name);
      }
    }

    // constraint: どの状態と幅にも出ない構成要素は、撮影の対象から抜けたまま気づけないので、失敗させる
    expect(
      elements.map((e) => e.name).filter((name) => !captured.has(name)),
    ).toEqual([]);
  });
}
