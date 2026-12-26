import type { KnipConfig } from "knip";

const CSS_IMPORT_RE = /@import\s+["']([^"']+)["'][^;]*;/g;

/**
 * CSS ファイルの `@import` を ES Module の import 文へ変換して knip に渡す。
 * Tailwind CSS 撤去後も、フォント依存の使用状況と未使用 CSS ファイルを検出するため。
 *
 * @param text 対象の CSS ファイルの文字列
 * @returns `@import` を `import` 文に書き換えたコード文字列
 */
function compileCss(text: string): string {
  const imports: string[] = [];
  let index = 0;
  for (const match of text.matchAll(CSS_IMPORT_RE)) {
    const specifier = match[1];
    if (specifier) {
      imports.push(`import _$${index++} from "${specifier}";`);
    }
  }
  return imports.join("\n");
}

const config: KnipConfig = {
  compilers: {
    css: compileCss,
  },
  workspaces: {
    ".": {
      entry: ["scripts/lint/plugin.mjs", "scripts/lint/fvsa-plugin.mjs"],
      project: ["scripts/**/*.{mjs,mts}"],
      ignoreDependencies: ["http-server", "reg-cli"],
    },
    e2e: {
      entry: [
        "lint/plugin.mjs",
        "screens/screen-map.mts",
        "computed-style/compare.mts",
      ],
      project: ["**/*.{ts,mjs,mts}"],
      ignore: ["screens/helpers/**"],
    },
    "apps/corporate-site": {
      entry: [
        "src/pages/**/*.astro",
        ".storybook/{main,preview}.ts",
        "src/**/*.stories.@(ts|tsx)",
        "src/{features,layouts,shared}/**/*.astro",
      ],
      project: ["src/**/*.{astro,ts,css}", "public/**/*"],
      ignoreDependencies: ["sharp"],
    },
    "packages/ui": {
      project: ["src/**/*.{ts,tsx,css}", ".storybook/**/*.{ts,css}"],
      // knip は MDX の import を読まないので、トークンのページの MDX だけが読む CSS を外す
      ignore: ["src/tokens/token-pages.module.css"],
    },
  },
  ignoreBinaries: ["terraform"],
  // fvsa-rule.mjs は配布元のまま写すので、このリポジトリが使わない export を指摘しない
  ignoreIssues: { "scripts/lint/fvsa-rule.mjs": ["exports", "unlisted"] },
  ignoreDependencies: [
    "textlint-rule-no-mix-dearu-desumasu",
    "textlint-rule-preset-ai-words-ja",
    "textlint-rule-prh",
    "textlint-rule-sentence-length",
  ],
};

export default config;
