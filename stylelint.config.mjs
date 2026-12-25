/**
 * コンポーネントの CSS（*.module.css）の書き方を確認する stylelint の設定。pnpm check:css が読む。
 * 書き方の決定は docs/adr/styling-css-modules.md にある。
 * message が TEXT-MIN-SIZE と FOCUS-ONE で始まる規則は、packages/ui/DESIGN.md のその ID の原則を確認する。
 * 色の値とプリミティブトークンの名前は scripts/check-raw-values.mjs が、
 * フォーカスのセレクタと動きを減らす設定の条件は scripts/check-utilities.mjs が見るので、ここには書かない。
 */

/** 画面の幅の段。今の画面が使う幅だけを並べる。 */
const BREAKPOINTS = ["40rem", "48rem", "760px", "64rem", "80rem", "96rem"];

/**
 * font-size と font に書ける値。文字の大きさはセマンティックトークンで指定する。
 * var() の予備の値（カンマから後ろ）は、大きさを直に書けるので許さない。
 */
const TOKEN_OR_INHERITED = [
  "/^var\\(\\s*--[^,]*\\)$/",
  "inherit",
  "initial",
  "unset",
];

/**
 * outline の値のうち、word（正規表現の断片）を、値の 1 語か var() の予備の値に書いた形に一致する正規表現を返す。
 * rgb() や calc() などの引数の中の語には一致しない。大文字と小文字は区別しない。
 */
const outlineWord = (word) => [
  new RegExp(`(?<!\\S)(?:${word})(?!\\S)(?![^()]*\\))`, "i"),
  new RegExp(
    `var\\(\\s*--[^\\s,()]+\\s*,(?:[^()]*\\s)?\\s*(?:${word})(?=[\\s)])`,
    "i",
  ),
];

/** 長さか割合の 0。符号、小数、指数、単位の有無を問わない。 */
const ZERO = "[+-]?(?:0+(?:\\.0*)?|\\.0+)(?:e[+-]?\\d+)?(?:[a-z]+|%)?";

/** outline-style が none になる値。inherit は、親に枠が無ければ none になる。 */
const NO_STYLE = "none|initial|unset|inherit";

/**
 * outline の枠を見えなくする値。プロパティごとに、書ける種類の値を並べる。
 * 16 進と関数で書く透明な色は、scripts/check-raw-values.mjs が色の値として止める。
 */
const INVISIBLE_OUTLINE = {
  "/^outline$/i": [NO_STYLE, ZERO, "transparent"].flatMap(outlineWord),
  "/^outline-style$/i": outlineWord(NO_STYLE),
  "/^outline-width$/i": outlineWord(ZERO),
  "/^outline-color$/i": outlineWord("transparent"),
};

export default {
  /** 理由を書いていない stylelint-disable を違反にする。 */
  reportDescriptionlessDisables: true,
  rules: {
    "selector-pseudo-class-disallowed-list": [
      ["global"],
      {
        message: ":global() を書かない。このコンポーネントが描く要素だけを指す",
      },
    ],
    "selector-max-id": [
      0,
      { message: "id のセレクタを書かない。class で指す" },
    ],
    "selector-attribute-name-disallowed-list": [
      ["data-testid"],
      { message: "data-testid をセレクタに書かない。class で指す" },
    ],
    "media-feature-name-value-allowed-list": [
      { "/width$/": BREAKPOINTS },
      {
        message: `画面の幅の段は ${BREAKPOINTS.join("、")} のどれかで書く`,
      },
    ],
    "at-rule-disallowed-list": [
      ["/^layer$/i", "/^keyframes$/i"],
      {
        /** 違反した at-rule の名前に合わせて、理由か置き場を示す文を返す。 */
        message: (atRule) =>
          atRule.toLowerCase().includes("layer")
            ? "*.module.css は @layer の外に書く"
            : "@keyframes は app の共有の CSS に置く",
      },
    ],
    /** どの名前にも一致しない形にして、@import の layer(名前) を止める。名前の無い layer は見ない。 */
    "layer-name-pattern": [
      "(?!)",
      { message: "*.module.css は @layer の外に書く" },
    ],
    "declaration-property-value-allowed-list": [
      { "/^font(-size)?$/i": TOKEN_OR_INHERITED },
      {
        /** 許していない font-size か font の宣言を、プロパティと値を添えて知らせる文を返す。 */
        message: (property, value) =>
          `TEXT-MIN-SIZE 文字の大きさはトークンの var(--…) で指定する (${property}: ${value})`,
      },
    ],
    "declaration-property-value-disallowed-list": [
      INVISIBLE_OUTLINE,
      {
        /** フォーカスの表示を消す outline の宣言を、プロパティと値を添えて知らせる文を返す。 */
        message: (property, value) =>
          `FOCUS-ONE フォーカスの表示を消さない (${property}: ${value})`,
      },
    ],
  },
};
