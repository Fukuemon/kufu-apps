#!/usr/bin/env node
// *.module.css 以外のコード（JS、TS、TSX、Astro、共有の CSS）に、DESIGN.md の原則（FOCUS-ONE、MOTION-REDUCE）に反する記述が無いかを確認する。
// *.module.css の同じ原則と TEXT-MIN-SIZE は stylelint（pnpm check:css）が見る。
// 色の値とプリミティブトークンの名前は check-raw-values.mjs が見る。
// 使い方: node check-design-rules.mjs [--doc <デザインシステムの DESIGN.md>] [ファイルかディレクトリ]...
//   --doc を渡すと、コードを読む前に、DOC_PRINCIPLE_IDS の各 id が文書の中にコードスパン（`FOCUS-ONE` など）で出るかを見る。
//     出ない id があれば、id を出して終了コード 2 で止める。
//   引数のパスを省くと TARGETS を読む。ディレクトリは、EXTENSIONS の拡張子のファイルを再帰で読む。
//     *.module.css、node_modules、. で始まるディレクトリ、EXCLUDES 配下は読まない。
//   ALLOW_MARK を含む行は見ず、外した行の数を出す。外す理由は、同じ行のコメントに書く。
// 終了コード: 0 は見つからなかった、1 は見つかった、2 はパスが読めないか、引数が正しくないか、原則の id が文書に無い
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative, resolve, sep } from "node:path";

// 画面とコンポーネントのコードの置き場
const TARGETS = ["./apps/corporate-site/src", "./packages/ui/src"];
// トークンの層のファイルと生成物、共有の CSS のように、原則の外にある置き場
const EXCLUDES = ["./packages/ui/src/tokens", "./packages/ui/src/styles"];
const CSS_EXTENSIONS = new Set([".css", ".scss"]);
const EXTENSIONS = [
  ".css",
  ".scss",
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".vue",
  ".svelte",
  ".astro",
  ".html",
  ".mdx",
];
const ALLOW_MARK = "design-system-allow";

// DESIGN.md にコードスパンで存在することを確認する、機械チェック対象の原則 ID（stylelint が担う TEXT-MIN-SIZE を含む）
const DOC_PRINCIPLE_IDS = ["TEXT-MIN-SIZE", "FOCUS-ONE", "MOTION-REDUCE"];

const RULES = [
  {
    id: "MOTION-REDUCE",
    label: "画面とコンポーネントのコードの、動きを減らす設定の条件",
    /**
     * `prefers-reduced-motion` の条件を含むトークンかを判定する。
     * 止め方は `packages/ui/src/styles/shared.css`（`EXCLUDES` 配下）の 1 か所に置く。
     */
    test: (_isCss, token) => /prefers-reduced-motion/.test(token),
  },
  {
    id: "FOCUS-ONE",
    label: "focus-ring のほかのフォーカスの書き方",
    /**
     * フォーカストークン（`focus-outline`・`focus-halo`）参照、`outline` 系プロパティ名（CSS 以外では末尾コロンのないトークンのみ）、
     * および非 `.module.css` の CSS における `:focus`・`:focus-visible`・`:focus-within` 擬似クラスかを判定する。
     * `focus-ring`・`focusin`・`.focus()` は対象外とする。
     * 限界: CSS 以外では末尾にコロンが付いたオブジェクトキー（`outline:`）を対象外にするため、`{ outline: "none" }` のような指定は見逃す。
     */
    test: (isCss, token) => {
      if (token === "focus-ring") return false;
      if (/(?:^|-)focus-(?:outline|halo)(?:\/|$)/.test(token)) return true;
      const outlineTarget = isCss ? token.replace(/:$/, "") : token;
      if (/^-?outline(?:-|$)/.test(outlineTarget)) return true;
      if (!isCss) return false;
      return /:focus(?:-visible|-within)?(?![\w-])/.test(token);
    },
  },
];

const excluded = EXCLUDES.map((p) => resolve(p));
/** 絶対パスが除外対象ディレクトリまたはその配下に含まれるかを返す。 */
const isExcluded = (abs) =>
  excluded.some((e) => abs === e || abs.startsWith(e + sep));

/** パスの `statSync` を実行し、読めない場合は終了コード 2 で止める。 */
const statOrExit = (p) => {
  try {
    return statSync(p);
  } catch (e) {
    console.error(`読めない: ${relative(".", p) || p}\n${e.message}`);
    process.exit(2);
  }
};

const files = [];
/** 指定パス配下から除外対象・`*.module.css`・`node_modules`・ドット始まりを除き、対象ファイルを `files` へ収集する。 */
const collect = (p) => {
  const abs = resolve(p);
  if (isExcluded(abs)) return;
  const stat = statOrExit(abs);
  if (stat.isDirectory()) {
    for (const name of readdirSync(abs).sort()) {
      if (name === "node_modules" || name.startsWith(".")) continue;
      if (name.endsWith(".module.css")) continue;
      const child = join(abs, name);
      if (statOrExit(child).isDirectory() || EXTENSIONS.includes(extname(name)))
        collect(child);
    }
  } else if (!abs.endsWith(".module.css")) {
    files.push(abs);
  }
};

let doc;
const paths = [];
for (let i = 2; i < process.argv.length; i++) {
  const arg = process.argv[i];
  if (arg === "--doc") {
    doc = process.argv[++i];
    if (doc === undefined || doc === "") {
      console.error(`${arg} の次に値が要る`);
      process.exit(2);
    }
  } else paths.push(arg);
}

if (doc !== undefined) {
  let text;
  try {
    text = readFileSync(resolve(doc), "utf8");
  } catch (e) {
    console.error(`読めない: ${doc}\n${e.message}`);
    process.exit(2);
  }
  const missing = DOC_PRINCIPLE_IDS.filter((id) => !text.includes(`\`${id}\``));
  if (missing.length) {
    for (const id of missing)
      console.error(`文書に無い原則の ID: ${id}（${doc}）`);
    console.error(
      "DOC_PRINCIPLE_IDS を、デザインシステムの文書の原則の ID に合わせる。原則を消したなら、規則も消す",
    );
    process.exit(2);
  }
}

for (const p of paths.length ? paths : TARGETS) collect(p);

/**
 * 1 行のソースを、`[]` と `()` の入れ子を保ちながら空白・引用符・区切り記号でトークン配列へ分割する。
 */
const tokenize = (line) => {
  const tokens = [];
  let depth = 0;
  let current = "";
  /** 組み立て中のトークンを配列へ追加し、バッファと括弧深さを初期化する。 */
  const flush = () => {
    if (current) tokens.push(current);
    current = "";
    depth = 0;
  };
  for (const c of line) {
    if (/[\s"'`]/.test(c) || (depth === 0 && /[{},;=<>]/.test(c))) {
      flush();
      continue;
    }
    if (c === "[" || c === "(") depth++;
    else if ((c === "]" || c === ")") && depth > 0) depth--;
    current += c;
  }
  flush();
  return tokens;
};

let found = 0;
let allowed = 0;
for (const file of files) {
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch (e) {
    console.error(`読めない: ${relative(".", file)}\n${e.message}`);
    process.exit(2);
  }
  const isCss = CSS_EXTENSIONS.has(extname(file));
  text.split("\n").forEach((line, i) => {
    if (line.includes(ALLOW_MARK)) {
      allowed++;
      return;
    }
    for (const token of tokenize(line)) {
      for (const { id, label, test } of RULES) {
        if (!test(isCss, token)) continue;
        found++;
        console.log(`${relative(".", file)}:${i + 1}: ${id} ${label} ${token}`);
      }
    }
  });
}

if (allowed) console.log(`${ALLOW_MARK} で外した行: ${allowed}`);
if (found) {
  console.log(
    `${found} か所に、画面を作るときの原則に反する記述がある。デザインシステムの文書の、行の ID の原則に沿って直す`,
  );
  process.exit(1);
}
console.log(
  `${files.length} 個のファイルに、画面を作るときの原則に反する記述はなかった`,
);
