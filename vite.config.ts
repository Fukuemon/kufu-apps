import { defineConfig } from "vite-plus";

const e2eDir = `${import.meta.dirname}/e2e`;

// fvsa の規則に渡す置き場と組み立ての場所（context/conventions/code-layers.md）。
// constraint: roots は lint を実行した場所からのパスなので、vp lint と vp check はリポジトリのルートで実行する
const fvsaOptions = {
  roots: ["apps/corporate-site/src"],
  compositionRoot: ["pages", "layouts", "content.config.ts"],
};

export default defineConfig({
  fmt: {
    printWidth: 80,
    ignorePatterns: [
      // apm が配置し、書き換えるファイル。整形すると次の apm install で差分が出る
      ".agents/**",
      ".claude/**",
      ".codex/**",
      "apm.yml",
      "apm.lock.yaml",
      "pnpm-lock.yaml",
      // constraint: scripts/build-tokens-css.mts が書き出す。整形すると、--check が JSON との食い違いとして失敗する
      "packages/ui/src/tokens/tokens.css",
      // スキル setup-e2e-lint から写した規則。配布元と diff で比べるため、配布元のままの書式で残す
      "e2e/lint/e2e-authoring-rule.mjs",
      // agent-harness のパッケージ fvsa から写した規則。配布元と diff で比べるため、配布元のままの書式で残す
      "scripts/lint/fvsa-rule.mjs",
      // スキル write-screen-spec から写した雛形。整形すると、雛形を写し直すときに配布元との差分が出る
      "docs/screens/_template/**",
      // スキル write-screen-spec から写した撮影のヘルパー。配布元と diff で比べるため、配布元のままの書式で残す
      "e2e/screens/helpers/**",
      // 画面仕様書の表、座標、構成要素の定義は生成し、--check がそのまま比べる。整形すると差分になる
      "docs/screens/*/**",
    ],
  },
  lint: {
    // constraint: plugins を書くと既定の一覧が置き換わり、挙げた plugin の correctness の規則もすべて有効になる(2026-12-25 に vp lint --print-config で確認)
    plugins: ["typescript", "unicorn", "import", "jsdoc"],
    categories: {
      correctness: "error",
    },
    rules: {
      "eslint/eqeqeq": "error",
      "eslint/max-classes-per-file": ["error", 0],
      "eslint/max-depth": ["error", 4],
      "eslint/no-param-reassign": "error",
      "eslint/no-unused-vars": "error",
      "import/no-cycle": "error",
      "import/no-default-export": "error",
      "import/no-mutable-exports": "error",
      "jsdoc/require-param-description": "error",
      "jsdoc/require-returns-description": "error",
      "kufu/require-function-doc": "error",
      "typescript/ban-ts-comment": [
        "error",
        { "ts-expect-error": "allow-with-description" },
      ],
      "typescript/consistent-type-definitions": ["error", "type"],
      "typescript/consistent-type-imports": "error",
      "typescript/no-explicit-any": "error",
      "typescript/no-misused-promises": "error",
      "typescript/no-non-null-assertion": "error",
      "typescript/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" },
      ],
      "typescript/no-unsafe-enum-comparison": "error",
      "typescript/no-unsafe-function-type": "error",
      "typescript/no-unsafe-type-assertion": "error",
      "typescript/only-throw-error": "error",
      "typescript/switch-exhaustiveness-check": "error",
      "unicorn/no-abusive-eslint-disable": "error",
    },
    jsPlugins: [
      "./e2e/lint/plugin.mjs",
      "./scripts/lint/plugin.mjs",
      "./scripts/lint/fvsa-plugin.mjs",
    ],
    overrides: [
      {
        // limit: .mjs は型の注記が無いので、値の型を追う no-unsafe の規則を TypeScript と astro のファイルにだけ掛ける。直す条件: .mjs に型を付けるか TypeScript にしたとき
        files: ["**/*.{ts,tsx,mts,cts,astro}"],
        rules: {
          "typescript/no-unsafe-argument": "error",
          "typescript/no-unsafe-assignment": "error",
          "typescript/no-unsafe-call": "error",
          "typescript/no-unsafe-member-access": "error",
          "typescript/no-unsafe-return": "error",
        },
      },
      {
        // constraint: Storybook の story の meta と preview.ts は、default export にする(出典: https://storybook.js.org/docs/writing-stories/csf)
        // constraint: Storybook の main.ts は、設定を default export にする(出典: https://storybook.js.org/docs/api/main-config/main-config)
        // constraint: Storybook の test-runner.ts は、設定を default export にする(出典: https://github.com/storybookjs/test-runner/blob/next/README.md)
        // constraint: Vite、Vitest、Astro、Playwright、commitlint は、設定を default export で読み込む(2026-12-25 に各設定ファイルの形で確認)
        // constraint: stylelint は、設定を default export で読み込む(出典: https://stylelint.io/user-guide/configure)
        files: [
          "**/*.stories.{ts,tsx}",
          "**/.storybook/{main,preview,test-runner}.ts",
          "**/{astro,commitlint,playwright,stylelint,vite,vitest}.config.{ts,mjs}",
        ],
        rules: { "import/no-default-export": "off" },
      },
      {
        // constraint: oxlint の JS プラグインは、plugin のオブジェクトを default export で読み込む(出典: https://oxc.rs/docs/guide/usage/linter/writing-js-plugins)
        files: [
          "e2e/lint/plugin.mjs",
          "scripts/lint/plugin.mjs",
          "scripts/lint/fvsa-plugin.mjs",
        ],
        rules: { "import/no-default-export": "off" },
      },
      {
        // constraint: 配布元から写したファイルは配布元と diff で比べるので、関数のコメントを足さない(2026-12-25 に、除外を外した vp lint が e2e の 2 か所を 30 件指摘することを確認)
        files: [
          "e2e/lint/e2e-authoring-rule.mjs",
          "e2e/screens/helpers/**",
          "scripts/lint/fvsa-rule.mjs",
        ],
        rules: {
          "kufu/require-function-doc": "off",
          "jsdoc/require-param-description": "off",
          "jsdoc/require-returns-description": "off",
        },
      },
      {
        // 層の向き、機能の境界、置き場を止める（docs/adr/corporate-site-fvsa-layers.md）
        files: [
          "apps/corporate-site/src/{features,infrastructure,domain,shared,pages}/**/*.{ts,tsx,astro}",
        ],
        rules: {
          "fvsa/layer-dependencies": ["error", fvsaOptions],
          // ページから機能の内部のコンポーネントへの import を止める。組み立ての場所は、機能の .astro を index.ts を通して読む
          "fvsa/role-files": [
            "error",
            {
              ...fvsaOptions,
              roles: [
                {
                  name: "view",
                  pattern: "*.astro",
                  forbidRoles: [],
                  forbidLayers: [],
                  forbidPackages: [],
                },
              ],
              compositionForbidRoles: ["view"],
            },
          ],
        },
      },
      {
        // テストの書き方の規則（docs/adr/oxlint-js-plugin-for-e2e-authoring-rule.md）。options は、vp check を流す場所に依らないよう絶対パスで渡す
        files: ["e2e/tests/**"],
        rules: {
          "e2e/e2e-authoring-rule": [
            "error",
            {
              testsDir: `${e2eDir}/tests`,
              fixedWaitAllowedFiles: [`${e2eDir}/tests/fixtures/caption.ts`],
              timeoutDefinitionFile: `${e2eDir}/tests/fixtures/timeouts.ts`,
            },
          ],
        },
      },
    ],
    options: { typeAware: true },
  },
});
