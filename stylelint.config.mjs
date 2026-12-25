/**
 * コンポーネントの CSS（*.module.css）の書き方を確認する stylelint の設定。pnpm check:css が読む。
 * 書き方の決定は docs/adr/styling-css-modules.md にある。
 * message が TEXT-MIN-SIZE と FOCUS-ONE で始まる規則は、packages/ui/DESIGN.md のその ID の原則を確認する。
 * 色の値とプリミティブトークンの名前は scripts/check-raw-values.mjs が、
 * フォーカスのセレクタと動きを減らす設定の条件は scripts/check-utilities.mjs が見るので、ここには書かない。
 */

/** 画面の幅の段。今の画面が使う幅だけを並べる。 */
const BREAKPOINTS = ["40rem", "48rem", "760px", "64rem", "80rem", "96rem"];

/** font-size と font に書ける値。文字の大きさはセマンティックトークンで指定する。 */
const TOKEN_OR_INHERITED = ["/^var\\(--.*\\)$/", "inherit", "initial", "unset"];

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
      ["layer", "keyframes"],
      {
        /** 違反した at-rule の名前に合わせて、理由か置き場を示す文を返す。 */
        message: (atRule) =>
          atRule.includes("layer")
            ? "*.module.css は @layer の外に書く"
            : "@keyframes は app の共有の CSS に置く",
      },
    ],
    "declaration-property-value-allowed-list": [
      { "font-size": TOKEN_OR_INHERITED, font: TOKEN_OR_INHERITED },
      {
        /** 許していない font-size か font の宣言を、プロパティと値を添えて知らせる文を返す。 */
        message: (property, value) =>
          `TEXT-MIN-SIZE 文字の大きさはトークンの var(--…) で指定する (${property}: ${value})`,
      },
    ],
    "declaration-property-value-disallowed-list": [
      { "/^outline(-style|-width)?$/": ["/(^|\\s)(none|0(px)?)(\\s|$)/"] },
      {
        /** フォーカスの表示を消す outline の宣言を、プロパティと値を添えて知らせる文を返す。 */
        message: (property, value) =>
          `FOCUS-ONE フォーカスの表示を消さない (${property}: ${value})`,
      },
    ],
  },
};
