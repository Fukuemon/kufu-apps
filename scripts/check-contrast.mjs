#!/usr/bin/env node
// セマンティックトークンの組が、WCAG 2.2 のコントラスト比の基準に届くかを確認する。
// コピーした後に、SOURCES、PREFIX、TEXT_PAIRS、NON_TEXT_PAIRS を、自分のトークンに合わせて書き換える。
// 使い方: node check-contrast.mjs [--root <ブロック>]... [--resolve-from <ディレクトリ>] [CSS のファイルかパッケージのパス]...
//   --root は、:root のほかに画面に効く値として読むブロックを、報告に出た形（`[data-theme=dark]`、`@media (prefers-color-scheme: dark) :root`）で渡す。
//   ダークモードのように条件ごとの値があるときは、条件ごとに --root を替えて流す。--root を渡すと、ほかの条件つきのブロックのセマンティックトークンの宣言は読み飛ばして数を出す
//   引数を省くと SOURCES を読む。リポジトリの中のファイルは ./ で始める。
//   パッケージのパス（`@scope/name/dist/tokens.css` の形）は、カレントディレクトリの package.json から解決する
//   --resolve-from は、パッケージのパスを解決する package.json のディレクトリ。モノレポで、パッケージが下の階層のワークスペース（`packages/ui` など）の依存にだけあるときに渡す
// 読む値: :root のブロック（`:root, :host` のようなセレクタの並びと、@layer の中を含む）の変数の宣言だけを、画面に効く値として読む。
//   値は、var() の参照（空白とフォールバックを含む）、#rgb、#rrggbb を受ける。同じ変数の値は、CSS のカスケードの順（!important、@layer の順、後の宣言）で決める。
//   rgb()、hsl()、色の名前、calc() は色に解決できないと報告する。
//   :root 以外のブロックと @media などの中の宣言は、PREFIX の変数なら確認できないと報告し、ほかの変数（プリミティブトークン）は読み飛ばして数を出す
// 終了コード: 0 は全部の組が基準に届いた、1 は届かない組か、色に解決できないトークンか、条件つきのブロックの中のセマンティックトークンの宣言か、CSS にない --root のブロックがある、2 は CSS が読めないか、--resolve-from の次にディレクトリがない
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { isAbsolute, join, resolve } from "node:path";

// tokens.css は、JSON から生成したプリミティブトークンとセマンティックトークンを持つ
// 暗い面（.surface-inverse）は、surface-inverse.css を足して --root .surface-inverse で流す。CONTRIBUTING.md の「デザインシステムを直すとき」にコマンドがある
const SOURCES = ["./packages/ui/src/tokens/tokens.css"];
// セマンティックトークンの接頭辞。組の名前に付けて CSS の変数の名前にする
const PREFIX = "--kufu-color-";
// --root を渡したときは、暗い面に載る組だけを確かめる。暗い面の中に明るい面を置かず（tokens.md の「テーマ」）、暗い面の文字の色は primary-soft である
const INVERSE = process.argv.includes("--root");

// 文字と、その下の面の組。4.5:1 以上
// 外している組と理由は packages/ui/design/tokens.md の「コントラストのチェックから外している組」にある
const TEXT_PAIRS = INVERSE
  ? [
      ...[
        "text",
        "text-secondary",
        "text-inverse-secondary",
        "primary-soft",
      ].map((fg) => [fg, "surface-canvas"]),
      ["text-inverse", "primary"],
    ]
  : [
      ...["surface", "surface-canvas", "surface-subtle"].flatMap((bg) => [
        ["text", bg],
        ["text-secondary", bg],
        // 誤りの文
        ["danger", bg],
      ]),
      ["primary", "surface"],
      ["primary", "surface-canvas"],
      ["text-inverse", "primary"],
      // 明るい面に置く、暗い色のリンクのボタン
      ["text-inverse", "action-strong"],
      ["text-inverse", "action-strong-hover"],
    ];

// 文字でないもの（入力欄と押せるものの枠、フォーカスの表示）と、その下の面の組。3:1 以上
// 枠の色を状態（hover、押下、エラー）で替えるときは、替えた後の色も組に入れる
// フォーカスの表示は黒の outline と黄の影の 2 重で、明るい面では黒（focus-outline）が、暗い面では黄（focus-halo）が見分けられる。暗い面の中の黒は 1.18:1 で見分けられないので、暗い面の組は focus-halo にする
const NON_TEXT_PAIRS = INVERSE
  ? [["focus-halo", "surface-canvas"]]
  : [
      ["primary", "surface"],
      ["focus-outline", "surface"],
      ["focus-outline", "surface-canvas"],
      // 入力欄の枠。デフォルト（border-field）、hover（text）、誤り（danger）の 3 つの色を、欄の面と、欄を置く画面の面の上で見る
      ...["border-field", "text", "danger"].flatMap((fg) => [
        [fg, "surface"],
        [fg, "surface-canvas"],
      ]),
    ];

const MAX_DEPTH = 10;
const roots = [];
const args = [];
let resolveFrom = ".";
for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i] === "--root") roots.push(process.argv[++i] ?? "");
  else if (process.argv[i] === "--resolve-from") {
    resolveFrom = process.argv[++i] ?? "";
    if (!resolveFrom || resolveFrom.startsWith("--")) {
      console.error(
        `--resolve-from の次には package.json のあるディレクトリを書く: ${resolveFrom}`,
      );
      process.exit(2);
    }
  } else args.push(process.argv[i]);
}
const sources = args.length ? args : SOURCES;
const properties = new Map();
const conditional = [];
let skipped = 0;
let otherConditions = 0;
// :root の宣言を、現れた順に並べる。全部を読んでから、カスケードの順で値を決める
const declarations = [];
// 名前のある @layer を、最初に現れた順に並べる。後の layer ほど通常の宣言で勝つ
const layers = [];
let anonymous = 0;
const matchedRoots = new Set();
for (const source of sources) {
  let css;
  try {
    css = readFileSync(locate(source), "utf8");
  } catch (e) {
    console.error(`読めない: ${source}\n${e.message}`);
    process.exit(2);
  }
  // コメントに残した古い値や例の宣言を、今の値として読まない
  readDeclarations(css.replace(/\/\*[\s\S]*?\*\//g, ""), source);
}
// 優先度が大きいほど勝ち、同じなら後の宣言が勝つ
const ranks = new Map();
for (const d of declarations) {
  // --root で渡したブロックは、:root より詳細度が高いものとして扱う。セレクタの詳細度は計算しない
  const rank = cascadeRank(d.layer, d.important) * 2 + (d.selected ? 1 : 0);
  if (rank >= (ranks.get(d.name) ?? -Infinity)) {
    properties.set(d.name, d.value);
    ranks.set(d.name, rank);
  }
}
const unmatched = roots.filter((r) => !matchedRoots.has(r));
if (unmatched.length) {
  console.error(
    `--root のブロックが CSS にない: ${unmatched.map((r) => `"${r}"`).join("、")}。セレクタの名前を直す`,
  );
  process.exit(1);
}
if (skipped)
  console.error(
    `:root 以外のブロックか条件つきのブロックにあるプリミティブトークンの宣言を ${skipped} 個読み飛ばした`,
  );
if (otherConditions)
  console.error(
    `--root の外の条件つきのブロックにあるセマンティックトークンの宣言を ${otherConditions} 個読み飛ばした`,
  );

if (conditional.length) {
  console.error(
    `条件つきのブロック（@media、:root 以外のセレクタなど）の中のセマンティックトークンの宣言は確認できない。画面に効く値として読むなら、ブロックを --root で渡して流す\n${conditional.join("\n")}`,
  );
  process.exit(1);
}

const failures = [];
/** 指定した前景・背景トークン組のコントラスト比を計算し、`minimum` 未満や色解決エラーを `failures` へ記録する。 */
const check = (pairs, minimum) => {
  for (const [fg, bg] of pairs) {
    try {
      const ratio = contrast(color(fg), color(bg));
      if (ratio < minimum)
        failures.push(
          `${fg} は ${bg} の上で ${ratio.toFixed(2)}:1。${minimum}:1 以上が要る`,
        );
    } catch (e) {
      failures.push(e.message);
    }
  }
};
check(TEXT_PAIRS, 4.5);
check(NON_TEXT_PAIRS, 3);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`${TEXT_PAIRS.length + NON_TEXT_PAIRS.length} 組が基準に届いた`);

/** ブロックの入れ子をたどり、`:root`（または `--root` 指定）の変数宣言を `declarations` へ、ほかの条件付きセマンティックトークンを `conditional` へ集める。 */
function readDeclarations(css, source) {
  const blocks = [];
  let text = "";
  /** `@layer` を除いた現在のブロック入れ子名を空白区切りで返す。 */
  const key = () => blocks.filter((b) => !/^@layer\b/.test(b)).join(" ");
  /** 外側のブロックが `@layer` のみで、最内セレクタの並びに `:root` を含む無条件ブロックかを返す。 */
  const isPlainRoot = () =>
    blocks.slice(0, -1).every((b) => /^@layer\b/.test(b)) &&
    blocks
      .at(-1)
      .split(",")
      .some((s) => s.trim() === ":root");
  /** 現在のブロックが無条件の `:root` または `--root` 指定に一致するかを判定し、一致した `--root` を記録する。 */
  const isRoot = () => {
    if (isPlainRoot()) return true;
    if (!roots.includes(key())) return false;
    matchedRoots.add(key());
    return true;
  };
  /** 現在いる `@layer` の入れ子名をドット区切りで返す。 */
  const layerName = () =>
    blocks
      .filter((b) => /^@layer\b/.test(b))
      .map(nameOf)
      .join(".");
  /** 蓄積した 1 文を `@layer` 宣言またはカスタムプロパティ宣言として処理し、バッファを空にする。 */
  const flush = () => {
    const statement = /^@layer\s+([^{]+)$/.exec(text.trim());
    if (statement)
      for (const n of statement[1].split(","))
        order([layerName(), n.trim()].filter(Boolean).join("."));
    const m = /^(--[\w-]+)\s*:\s*([\s\S]+)$/.exec(text.trim());
    text = "";
    if (!m || !blocks.length) return;
    const important = /!important\s*$/i.test(m[2]);
    const value = m[2].replace(/\s*!important\s*$/i, "").trim();
    if (isRoot())
      declarations.push({
        name: m[1],
        value,
        layer: layerName(),
        important,
        selected: !isPlainRoot(),
      });
    else if (m[1].startsWith(PREFIX) && roots.length) otherConditions++;
    else if (m[1].startsWith(PREFIX))
      conditional.push(`${source}: ${key()} の ${m[1]}`);
    else skipped++;
  };
  for (const ch of css) {
    if (ch === "{") {
      const prelude = text.trim().replace(/\s+/g, " ");
      // 名前のない @layer は、それぞれ別の layer にする
      blocks.push(
        prelude === "@layer" ? `@layer (anonymous ${anonymous++})` : prelude,
      );
      if (/^@layer\b/.test(blocks.at(-1))) order(layerName());
      text = "";
    } else if (ch === "}") {
      flush();
      blocks.pop();
    } else if (ch === ";") flush();
    else text += ch;
  }
}

/** `@layer` ブロック見出しからレイヤー名だけを取り出す。 */
function nameOf(block) {
  return block.replace(/^@layer\s*/, "").trim();
}

/** 初出のレイヤー名を出現順リスト `layers` へ登録する。 */
function order(name) {
  if (name && !layers.includes(name)) layers.push(name);
}

/**
 * CSS のカスケード優先順位を数値化して返す。
 * 通常宣言は後の layer と layer 外が強く、`!important` は全通常宣言に勝ち layer 順が逆になる。
 * 入れ子の layer はドット連結の 1 レイヤーとして扱い、親子間の細かい規則は扱わない。
 */
function cascadeRank(layer, important) {
  const base = layers.length + 1;
  const position = layer ? layers.indexOf(layer) : base;
  return important ? 2 * base + (layer ? base - position : 0) : position;
}

/** ソース指定を絶対パスへ解決する。絶対・相対パス以外は `--resolve-from` 配下の `package.json` から解決する。 */
function locate(source) {
  if (isAbsolute(source) || source.startsWith(".")) return resolve(source);
  return createRequire(join(resolve(resolveFrom), "package.json")).resolve(
    source,
  );
}

/** `var()` の参照を最大 `MAX_DEPTH` 段までたどり、6 桁の 16 進色（`#rrggbb`）を返す。参照先が無ければフォールバックを使い、循環・未定義・非 16 進は例外を投げる。 */
function color(token) {
  let value = `var(${PREFIX}${token})`;
  const seen = new Set();
  for (;;) {
    const ref = /^var\(\s*(--[\w-]+)\s*(?:,\s*([\s\S]+?))?\s*\)$/.exec(value);
    if (!ref) break;
    if (seen.has(ref[1]))
      throw new Error(`${token} の参照が ${ref[1]} で循環する`);
    if (seen.size >= MAX_DEPTH)
      throw new Error(`${token} の参照が ${MAX_DEPTH} 段を超える`);
    seen.add(ref[1]);
    if (properties.has(ref[1])) value = properties.get(ref[1]);
    else if (ref[2] !== undefined) value = ref[2];
    else throw new Error(`${ref[1]} が定義されていない（${token}）`);
  }
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(value);
  if (short)
    value = `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`;
  if (!/^#[0-9a-f]{6}$/i.test(value))
    throw new Error(`${token} の値 ${value} は 16 進の色でない`);
  return value;
}

/** 6 桁の 16 進色から WCAG の相対輝度（0〜1）を算出する。 */
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** 2 つの 16 進色の WCAG コントラスト比（1〜21）を算出する。 */
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
