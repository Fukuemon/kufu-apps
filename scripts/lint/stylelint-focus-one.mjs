/**
 * `*.module.css` のフォーカスのセレクタ（`:focus`、`:focus-visible`、`:focus-within`）を禁止する stylelint プラグイン。
 * フォーカスの表示は `packages/ui/src/styles/shared.css` の `.focus-ring` だけで付ける（`FOCUS-ONE`）。
 * `:not(:focus-visible)` のように `:not(...)` の中で否定された擬似クラスは対象外とする。
 */
import stylelint from "stylelint";

const { createPlugin, utils } = stylelint;

const RULE_NAME = "kufu/focus-one";
const FOCUS_PSEUDO_RE = /^:(?:focus-visible|focus-within|focus)(?![\w-])/i;
const FOCUS_STYLE_PROP_RE = /^(?:outline|box-shadow|border)(?:-|$)/i;

const messages = utils.ruleMessages(RULE_NAME, {
  /** フォーカスセレクタ内で枠・影の宣言が書かれたときのメッセージ。 @param prop 違反した CSS プロパティ名 @returns 違反メッセージ */
  rejectedDecl: (prop) =>
    `FOCUS-ONE フォーカスのセレクタの中で ${String(prop)} を指定しない。フォーカスの表示は共有の CSS の focus-ring だけで付ける`,
  /** フォーカスセレクタ自体が書かれたときのメッセージ。 @param selector 違反したセレクタ @returns 違反メッセージ */
  rejectedSelector: (selector) =>
    `FOCUS-ONE フォーカスのセレクタを書かない。フォーカスの表示は共有の CSS の focus-ring だけで付ける (${String(selector)})`,
});

/**
 * セレクタ文字列に `:not(...)` の外側の `:focus`・`:focus-visible`・`:focus-within` が含まれるかを返す。
 * 括弧の入れ子を追跡し、`:not(` の内側にある擬似クラスは否定されているため除外する。
 *
 * @param selector CSS ルールのセレクタ文字列
 * @returns フォーカス擬似クラスを含む場合は true
 */
function hasFocusPseudo(selector) {
  let notDepth = 0;
  const stack = [];
  let quote = null;

  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i];
    if (quote) {
      if (ch === "\\") {
        i++;
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "\\") {
      i++;
      continue;
    }
    if (ch === "(") {
      const before = selector.slice(0, i);
      const isNot = /:not$/i.test(before);
      stack.push(isNot);
      if (isNot) notDepth++;
      continue;
    }
    if (ch === ")") {
      const wasNot = stack.pop();
      if (wasNot) notDepth--;
      continue;
    }
    if (ch === ":" && notDepth === 0) {
      // `::` で始まる擬似要素は対象外
      if (selector[i + 1] === ":") {
        i++;
        continue;
      }
      if (FOCUS_PSEUDO_RE.test(selector.slice(i))) {
        return true;
      }
    }
  }
  return false;
}

/**
 * 対象ルールまたは CSS ネストの祖先ルールがフォーカス擬似クラスを持つかを判定する。
 *
 * @param rule PostCSS の Rule ノード
 * @returns 自身または祖先にフォーカス擬似クラスがある場合は true
 */
function isInFocusRule(rule) {
  let current = rule;
  while (current && current.type !== "root") {
    if (current.type === "rule" && hasFocusPseudo(current.selector)) {
      return true;
    }
    current = current.parent;
  }
  return false;
}

/**
 * `kufu/focus-one` のルール本体。
 * フォーカスセレクタ内の `outline`・`box-shadow`・`border` 宣言を個別に報告し、
 * それ以外の宣言だけを持つフォーカスセレクタもルール単位で報告する。
 *
 * @param primary ルールの有効フラグ（`true` で有効）
 * @returns PostCSS ルートを受け取る検査関数
 */
function ruleFunction(primary) {
  return (root, result) => {
    const valid = utils.validateOptions(result, RULE_NAME, {
      actual: primary,
      possible: [true],
    });
    if (!valid) return;

    root.walkRules((rule) => {
      if (!isInFocusRule(rule)) return;

      let hasFocusStyleDecl = false;
      rule.walkDecls((decl) => {
        if (FOCUS_STYLE_PROP_RE.test(decl.prop)) {
          hasFocusStyleDecl = true;
        }
      });

      rule.each((node) => {
        if (node.type !== "decl") return;
        if (!FOCUS_STYLE_PROP_RE.test(node.prop)) return;
        utils.report({
          result,
          ruleName: RULE_NAME,
          node,
          message: messages.rejectedDecl(node.prop),
        });
      });

      if (!hasFocusStyleDecl && hasFocusPseudo(rule.selector)) {
        utils.report({
          result,
          ruleName: RULE_NAME,
          node: rule,
          message: messages.rejectedSelector(rule.selector),
        });
      }
    });
  };
}

ruleFunction.ruleName = RULE_NAME;
ruleFunction.messages = messages;

export const focusOnePlugin = createPlugin(RULE_NAME, ruleFunction);
