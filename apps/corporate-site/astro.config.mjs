// @ts-check
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  compressHTML: true,
  integrations: [react()],
  vite: {
    resolve: {
      tsconfigPaths: true,
    },
    plugins: [tailwindcss()],
    build: {
      // constraint: Astro が build.target を esnext に固定するので、指定しないと本番の CSS に接頭辞が付かない。値は対象のブラウザのバージョンの下限で、Vite の既定（baseline-widely-available）と同じ値を書き写している。Vite の既定が変わっても追従しない
      cssTarget: [
        "chrome111",
        "edge111",
        "firefox114",
        "safari16.4",
        "ios16.4",
      ],
    },
  },
});
