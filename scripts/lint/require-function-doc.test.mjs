/**
 * scripts/lint/require-function-doc.mjs と標準の jsdoc タグ説明規則の動作を検証する。
 * 実行: node --test scripts/lint/require-function-doc.test.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { hasDocDescription } from "./require-function-doc.mjs";

const rootDir = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const pluginPath = resolve(
  fileURLToPath(new URL("./plugin.mjs", import.meta.url)),
);
const vpBin = join(rootDir, "node_modules/.bin/vp");

/**
 * 一時ディレクトリに設定とソースを書き出して oxlint を実行し、診断一覧を返す。
 * テスト用のディレクトリは実行後に削除する。
 */
function runLint(files) {
  const dir = mkdtempSync(join(tmpdir(), "require-function-doc-"));
  try {
    const configPath = join(dir, "oxlint.json");
    writeFileSync(
      configPath,
      JSON.stringify({
        plugins: ["jsdoc"],
        categories: { correctness: "off" },
        jsPlugins: [pluginPath],
        rules: {
          "kufu/require-function-doc": "error",
          "jsdoc/require-param-description": "error",
          "jsdoc/require-returns-description": "error",
        },
      }),
    );

    const targets = [];
    for (const [name, content] of Object.entries(files)) {
      const filePath = join(dir, name);
      writeFileSync(filePath, content);
      targets.push(filePath);
    }

    const result = spawnSync(
      vpBin,
      ["lint", "-c", configPath, "-f", "json", ...targets],
      { cwd: rootDir, encoding: "utf8" },
    );

    assert.ok(
      result.status === 0 || result.status === 1,
      `oxlint の実行に失敗した (status=${result.status}): ${result.stderr}`,
    );

    const parsed = JSON.parse(result.stdout);
    return parsed.diagnostics
      .map((d) => ({
        file: d.filename.split("/").pop(),
        code: d.code,
        message: d.message,
        line: d.labels?.[0]?.span?.line ?? 0,
      }))
      .sort(
        (a, b) =>
          a.file.localeCompare(b.file) ||
          a.line - b.line ||
          a.code.localeCompare(b.code),
      );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

await test("hasDocDescription: 本文の有無を判定できる", () => {
  assert.equal(hasDocDescription("* 説明の本文。 "), true);
  assert.equal(
    hasDocDescription("*\n * 説明の本文。\n * @param x 値\n "),
    true,
  );
  assert.equal(hasDocDescription("*\n * @description 説明の本文。\n "), true);
  assert.equal(hasDocDescription("*\n * @desc 説明の本文。\n "), true);

  assert.equal(hasDocDescription("*"), false);
  assert.equal(hasDocDescription("*   "), false);
  assert.equal(hasDocDescription("*\n *\n "), false);
  assert.equal(
    hasDocDescription("*\n * @param x 値\n * @returns 結果\n "),
    false,
  );
  assert.equal(hasDocDescription("*\n * @description\n "), false);
  assert.equal(hasDocDescription("*\n * @type {string}\n "), false);
});

await test("有効なケース: JSDoc と本文のある関数と、無名コールバックは違反にならない", () => {
  const diagnostics = runLint({
    "valid.ts": [
      "/** 通常の関数宣言。 */",
      "function plain(x: number) { return x; }",
      "",
      "/** 公開する関数宣言。 */",
      "export function exported(x: number) { return x; }",
      "",
      "/** 変数に代入したアロー関数。 */",
      "const arrow = (x: number) => x;",
      "",
      "/** 公開するアロー関数。 */",
      "export const exportedArrow = (x: number) => x;",
      "",
      "/** 関数式。 */",
      "const fnExpr = function (x: number) { return x; };",
      "",
      "/** 説明とタグの説明を併記した関数。 @param x 入力値 @returns 2 倍の値 */",
      "export function withTags(x: number) { return x * 2; }",
      "",
      "/** 抑制コメントを挟んだ関数。 */",
      "// oxlint-disable-next-line no-unused-vars",
      "const afterDirective = () => 1;",
      "",
      "export const obj = {",
      "  /** メソッド構文。 */",
      "  method() { return 1; },",
      "  /** プロパティのアロー関数。 */",
      "  propArrow: () => 2,",
      "};",
      "",
      "/** クラスメソッドとフィールド関数。 */",
      "export class Box {",
      "  /** メソッド。 */",
      "  run() { return 1; }",
      "  /** フィールド関数。 */",
      "  action = () => 2;",
      "}",
      "",
      "let handler: () => void;",
      "/** 代入式。 */",
      "handler = () => {};",
      "",
      "/** コールバックと高階関数の戻り値はコメント不要。 */",
      "export const callbacks = [1, 2].map((n) => n + 1).filter(function (n) { return n > 1; });",
      "/** 高階関数の外側だけコメントが必要。 */",
      "export const makeAdder = (a: number) => (b: number) => a + b;",
      "export { plain, arrow, fnExpr, afterDirective, handler };",
    ].join("\n"),
    "valid-comments.ts": [
      "/** 理由のコメントを挟んだ関数。 */",
      "// constraint: 外部の API がこの形を求める(2026-12-25 に確認)",
      "export function afterConstraint() { return 1; }",
      "/** ブロック形の抑制コメントを挟んだ関数。 */",
      "/* oxlint-disable-next-line no-unused-vars */",
      "export const afterBlockDirective = () => 2;",
      "/** 型の抑制コメントを挟んだ関数。 */",
      "// @ts-expect-error: 抑制の例",
      "export const afterTsDirective = () => 3;",
      "/** as で包んだ関数。 */",
      "export const wrappedAs = (() => 4) as () => number;",
      "/** satisfies で包んだ関数。 */",
      "export const wrappedSatisfies = (() => 5) satisfies () => number;",
    ].join("\n"),
    "valid-default.ts": [
      "/** デフォルト公開のアロー関数。 */",
      "export default () => 1;",
    ].join("\n"),
    "valid.tsx": [
      "/** ボタンを描画するコンポーネント。 */",
      "export function SampleButton() {",
      "  return <button onClick={() => {}}>ok</button>;",
      "}",
    ].join("\n"),
    "valid.astro": [
      "---",
      "/** ページ見出しを作る。 */",
      "const makeTitle = () => 'top';",
      "const title = makeTitle();",
      "---",
      "<h1>{title}</h1>",
      "<script>",
      "  /** クリック時の処理。 */",
      "  const onClick = () => {};",
      "  window.addEventListener('click', () => onClick());",
      "</script>",
    ].join("\n"),
  });

  assert.deepEqual(diagnostics, []);
});

await test("無効なケース: コメントの無い関数を型・ファイル種別ごとに検出する", () => {
  const diagnostics = runLint({
    "missing.ts": [
      "function noDoc() { return 1; }",
      "// 行コメントは JSDoc ではない",
      "export function lineCommentOnly() { return 2; }",
      "/* 通常のブロックコメントは JSDoc ではない */",
      "const blockCommentOnly = () => 3;",
      "/*** アスタリスク 3 つは JSDoc ではない */",
      "const tripleStar = function () { return 4; };",
      "export const obj = {",
      "  render: () => 5,",
      "  play() { return 6; },",
      "};",
      "let assignFn: () => number;",
      "assignFn = () => 7;",
      "export class Box {",
      "  method() { return 8; }",
      "  field = () => 9;",
      "}",
      "export { noDoc, blockCommentOnly, tripleStar, assignFn };",
    ].join("\n"),
    "missing-default.ts": "export default () => 1;\n",
    "missing-gap.ts": [
      "/** ファイルの先頭の説明。 */",
      "",
      "export function afterFileHeader() { return 1; }",
    ].join("\n"),
    "missing-wrapped.ts": [
      "export const wrappedAs = (() => 1) as () => number;",
      "export const wrappedSatisfies = (() => 2) satisfies () => number;",
    ].join("\n"),
    "missing.tsx": "export const Badge = () => <span>ok</span>;\n",
    "missing.astro": [
      "---",
      "const frontmatterFn = () => 'x';",
      "---",
      "<p>{frontmatterFn()}</p>",
      "<script>",
      "  function scriptFn() {}",
      "  scriptFn();",
      "</script>",
    ].join("\n"),
  });

  assert.deepEqual(
    diagnostics.map((d) => [d.file, d.line, d.code]),
    [
      ["missing-default.ts", 1, "kufu(require-function-doc)"],
      ["missing-gap.ts", 3, "kufu(require-function-doc)"],
      ["missing-wrapped.ts", 1, "kufu(require-function-doc)"],
      ["missing-wrapped.ts", 2, "kufu(require-function-doc)"],
      ["missing.astro", 2, "kufu(require-function-doc)"],
      ["missing.astro", 6, "kufu(require-function-doc)"],
      ["missing.ts", 1, "kufu(require-function-doc)"],
      ["missing.ts", 3, "kufu(require-function-doc)"],
      ["missing.ts", 5, "kufu(require-function-doc)"],
      ["missing.ts", 7, "kufu(require-function-doc)"],
      ["missing.ts", 9, "kufu(require-function-doc)"],
      ["missing.ts", 10, "kufu(require-function-doc)"],
      ["missing.ts", 13, "kufu(require-function-doc)"],
      ["missing.ts", 15, "kufu(require-function-doc)"],
      ["missing.ts", 16, "kufu(require-function-doc)"],
      ["missing.tsx", 1, "kufu(require-function-doc)"],
    ],
  );
});

await test("無効なケース: 説明本文が空のコメントと、説明の無い @param / @returns を検出する", () => {
  const diagnostics = runLint({
    "empty-and-tags.ts": [
      "/** */",
      "export function emptyInline() { return 1; }",
      "",
      "/**",
      " *",
      " */",
      "export function emptyMultiline() { return 2; }",
      "",
      "/**",
      " * @param x 入力値",
      " * @returns 結果",
      " */",
      "export function tagsOnly(x: number) { return x; }",
      "",
      "/**",
      " * 説明あり。",
      " * @param x",
      " * @returns",
      " */",
      "export function emptyTagDescriptions(x: number) { return x; }",
    ].join("\n"),
  });

  const summary = diagnostics
    .map((d) => [d.line, d.code, d.message])
    .sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1]));

  assert.deepEqual(summary, [
    [
      1,
      "kufu(require-function-doc)",
      "関数のコメントに説明の本文を書いてください。",
    ],
    [
      4,
      "kufu(require-function-doc)",
      "関数のコメントに説明の本文を書いてください。",
    ],
    [
      9,
      "kufu(require-function-doc)",
      "関数のコメントに説明の本文を書いてください。",
    ],
    [
      17,
      "jsdoc(require-param-description)",
      "Missing JSDoc `@param` description.",
    ],
    [
      18,
      "jsdoc(require-returns-description)",
      "Missing JSDoc `@returns` description.",
    ],
  ]);
});
