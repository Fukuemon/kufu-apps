import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import storycap from "@storycap-testrun/browser/vitest-plugin";
import { defineBrowserCommand, playwright } from "@vitest/browser-playwright";
import { defineConfig, defineProject } from "vitest/config";

// story 側 VRT の撮影 (@kufu/ui)。比較は root の reg-cli が行う。
// 幅は 1280px に固定し、高さは全 story の内容より十分大きく取って @storycap-testrun/browser の
// 1 回撮影（body.screenshot）を通す。画像の高さは body の内容に一致する。詳細は README.md の VRT 節。
const VIEWPORT = { width: 1280, height: 2000 };

/**
 * ポインタを viewport 右下の要素の無い座標へ退避する。
 * Playwright 1.64 の Chromium では既定のポインタ位置 (0, 0) で `<label>` 等に `:hover` が当たりうるため、
 * story の描画前に退避して意図しない `:hover` の写り込みを防ぐ。
 */
const resetPointer = defineBrowserCommand(async (ctx) => {
  await ctx.page.mouse.move(VIEWPORT.width - 1, VIEWPORT.height - 1);
});

export default defineConfig({
  test: {
    projects: [
      defineProject({
        plugins: [
          storybookTest({ configDir: ".storybook" }),
          storycap({
            viewport: VIEWPORT,
            output: { dir: "../../.vrt/actual/ui", file: "[id].png" },
          }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            provider: playwright(),
            headless: true,
            instances: [{ browser: "chromium" }],
            commands: { resetPointer },
          },
          setupFiles: ["./.storybook/vitest.setup.ts"],
        },
      }),
    ],
  },
});
