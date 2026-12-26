/**
 * コンポーネントの CSS（*.module.css）の書き方を確認する stylelint の設定。pnpm check:css が読む。
 * 書き方の決定は docs/adr/styling-css-modules.md にある。
 * message が TEXT-MIN-SIZE、FOCUS-ONE、MOTION-REDUCE で始まる規則は、packages/ui/DESIGN.md のその ID の原則を確認する。
 * 色の値とプリミティブトークンの名前は scripts/check-raw-values.mjs が、
 * *.module.css 以外のファイル（JS、TS、Astro、共有 CSS）のフォーカスと動きを減らす設定の検査は scripts/check-design-rules.mjs が見る。
 */
import { focusOnePlugin } from "./scripts/lint/stylelint-focus-one.mjs";

/** 画面の幅の段。今の画面が使う幅だけを並べる。 */
const BREAKPOINTS = ["40rem", "48rem", "760px", "64rem", "80rem", "96rem"];

/**
 * font-size に書ける値。文字の大きさはセマンティックトークンで指定する。
 * var() の予備の値（カンマから後ろ）は、大きさを直に書けるので許さない。
 */
const TOKEN_OR_INHERITED = [
  "/^var\\(\\s*--[^,]*\\)$/",
  "inherit",
  "initial",
  "unset",
];

/** font の中の 1 つの値。予備の値の無い var() だけにする。 */
const TOKEN_VAR = "var\\(\\s*--[\\w-]+\\s*\\)";

/** font に書ける値。直接書いた大きさを混ぜられないように、var() を空白か / で並べた形だけにする。 */
const TOKENS_OR_INHERITED = [
  new RegExp(`^${TOKEN_VAR}(?:(?:\\s*/\\s*|\\s+)${TOKEN_VAR})*$`),
  "inherit",
  "initial",
  "unset",
];

export default {
  /** 理由を書いていない stylelint-disable を違反にする。 */
  reportDescriptionlessDisables: true,
  plugins: [focusOnePlugin],
  rules: {
    "kufu/focus-one": true,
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
    "media-feature-name-disallowed-list": [
      ["/^prefers-reduced-motion$/i"],
      {
        message:
          "MOTION-REDUCE 動きを減らす設定の条件は packages/ui/src/styles/shared.css に置く",
      },
    ],
    "at-rule-disallowed-list": [
      ["/^layer$/i", "/^keyframes$/i", "/^import$/i"],
      {
        /** 違反した at-rule の名前に合わせて、理由か置き場を示す文を返す。 */
        message: (atRule) => {
          const name = atRule.toLowerCase();
          if (name.includes("layer"))
            return "*.module.css は @layer の外に書く";
          if (name.includes("import"))
            return "*.module.css に @import を書かない。別のファイルの class は composes で使う";
          return "@keyframes は app の共有の CSS に置く";
        },
      },
    ],
    "property-disallowed-list": [
      ["/^outline(?:-|$)/i"],
      {
        /** フォーカスの表示を個別に指定または消去する outline 系プロパティを知らせる文を返す。 */
        message: (property) =>
          `FOCUS-ONE フォーカスの表示は共有の CSS の focus-ring だけで付ける (${property})`,
      },
    ],
    "declaration-property-value-allowed-list": [
      {
        "/^font-size$/i": TOKEN_OR_INHERITED,
        "/^font$/i": TOKENS_OR_INHERITED,
      },
      {
        /** 許していない font-size か font の宣言を、プロパティと値を添えて知らせる文を返す。 */
        message: (property, value) =>
          `TEXT-MIN-SIZE 文字の大きさはトークンの var(--…) で指定する (${property}: ${value})`,
      },
    ],
    "declaration-property-value-disallowed-list": [
      {
        "/.*/": ["/--kufu-color-focus-(?:outline|halo)(?![\\w-])/i"],
      },
      {
        /** フォーカストークンの参照を知らせる文を返す。 */
        message: (property, value) =>
          `FOCUS-ONE フォーカスのトークンは共有の CSS の focus-ring だけで使う (${property}: ${value})`,
      },
    ],
  },
};
