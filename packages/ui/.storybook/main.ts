import tailwindcss from "@tailwindcss/vite";
import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
    // 状態の story で、hover の見た目をマウスを乗せずに出す
    "storybook-addon-pseudo-states",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  /**
   * 画面のカタログ（corporate-site の Storybook）を同じサイドバーに並べる参照先を返す。
   * 公開先では `scripts/build-storybook-pages.mjs` が隣接ディレクトリ（`../corporate-site`）に置き、手元では 6007 番ポートを指す。
   */
  refs: (_config, { configType }) => ({
    "corporate-site": {
      title: "画面",
      url:
        configType === "DEVELOPMENT"
          ? "http://127.0.0.1:6007"
          : "../corporate-site",
    },
  }),
  /** Storybook の Vite 設定に Tailwind CSS のプラグインを追加して返す。 */
  viteFinal: async (config) =>
    mergeConfig(config, {
      plugins: [tailwindcss()],
    }),
};

export default config;
