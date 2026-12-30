// constraint: `.storybook/` は tsconfig の include に入らないので、`import.meta.glob` の型をここで読み込む
/// <reference types="vite/client" />
import "../src/styles/globals.css";

import type { Preview } from "@storybook-astro/framework";

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    // limit: クライアントのビルドは Astro コンポーネントの import を捨てるので、story が使う `.module.css` はここで読み込む
    // constraint: Vite は値を使わない CSS Modules の CSS を出力しないので、export する preview に class 名を持たせる
    cssModules: import.meta.glob(
      [
        "../src/**/*.module.css",
        "../../../packages/ui/src/base/**/*.module.css",
      ],
      { eager: true },
    ),
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
