/**
 * `*.module.css` のフォーカスのセレクタ（`:focus`、`:focus-visible`、`:focus-within`）を禁止する stylelint プラグイン。
 * フォーカスの表示は `packages/ui/src/styles/shared.css` の `.focus-ring` だけで付ける（`FOCUS-ONE`）。
 * `:not(:focus-visible)` のように奇数段の `:not(...)` の中で否定された擬似クラスは対象外とし、
 * `:not(:not(:focus-visible))` のように否定が打ち消される場合は違反とする。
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
 * セレクタ文字列から、文字列リテラルの外側にある CSS ブロックコメントを取り除く。
 *
 * @param selector CSS ルールのセレクタ文字列
 * @returns コメントを除いたセレクタ文字列
 */
function stripSelectorComments(selector) {
  let out = "";
  let quote = null;
  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i];
    if (quote) {
      out += ch;
      if (ch === "\\" && i + 1 < selector.length) {
        out += selector[++i];
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      continue;
    }
    if (ch === "\\" && i + 1 < selector.length) {
      out += ch + selector[++i];
      continue;
    }
    if (ch === "/" && selector[i + 1] === "*") {
      const end = selector.indexOf("*/", i + 2);
      if (end === -1) break;
      i = end + 1;
      continue;
    }
    out += ch;
  }
  return out;
}

/**
 * セレクタ文字列に肯定された `:focus`・`:focus-visible`・`:focus-within` が含まれるかを返す。
 * コメントを取り除いたうえで括弧の入れ子を追跡し、奇数段の `:not(` の内側だけを否定として除外する。
 *
 * @param selector CSS ルールのセレクタ文字列
 * @returns 肯定されたフォーカス擬似クラスを含む場合は true
 */
function hasFocusPseudo(selector) {
  const cleaned = stripSelectorComments(selector);
  let notDepth = 0;
  const stack = [];
  let quote = null;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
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
      const before = cleaned.slice(0, i);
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
    if (ch === ":" && notDepth % 2 === 0) {
      // `::` で始まる擬似要素は対象外
      if (cleaned[i + 1] === ":") {
        i++;
        continue;
      }
      if (FOCUS_PSEUDO_RE.test(cleaned.slice(i))) {
        return true;
      }
    }
  }
  return false;
}

/**
 * 対象ノードからルートまで祖先をたどり、肯定されたフォーカス擬似クラスを持つ Rule ノードを全て返す。
 * `@media`・`@supports` などの at-rule をまたいで祖先ルールをたどる。
 *
 * @param node 起点となる PostCSS ノード
 * @returns フォーカス擬似クラスを持つ祖先 Rule ノードの配列
 */
function findAncestorFocusRules(node) {
  const matched = [];
  let current = node.parent;
  while (current && current.type !== "root") {
    if (current.type === "rule" && hasFocusPseudo(current.selector)) {
      matched.push(current);
    }
    current = current.parent;
  }
  return matched;
}

/**
 * `kufu/focus-one` のルール本体。
 * 宣言側から祖先のフォーカス規則をたどり、`outline`・`box-shadow`・`border` の違反を宣言ごとに 1 回だけ報告する。
 * それらの宣言を持たないフォーカスセレクタもルール単位で 1 回だけ報告する。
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

    const focusRulesWithStyleDecl = new Set();

    root.walkDecls((decl) => {
      if (!FOCUS_STYLE_PROP_RE.test(decl.prop)) return;
      const ancestorFocusRules = findAncestorFocusRules(decl);
      if (ancestorFocusRules.length === 0) return;

      for (const rule of ancestorFocusRules) {
        focusRulesWithStyleDecl.add(rule);
      }
      utils.report({
        result,
        ruleName: RULE_NAME,
        node: decl,
        message: messages.rejectedDecl(decl.prop),
      });
    });

    root.walkRules((rule) => {
      if (!hasFocusPseudo(rule.selector)) return;
      if (focusRulesWithStyleDecl.has(rule)) return;

      utils.report({
        result,
        ruleName: RULE_NAME,
        node: rule,
        message: messages.rejectedSelector(rule.selector),
      });
    });
  };
}

ruleFunction.ruleName = RULE_NAME;
ruleFunction.messages = messages;

export const focusOnePlugin = createPlugin(RULE_NAME, ruleFunction);
