/**
 * 関数に JSDoc コメント（/** ... *\/）と説明の本文があるかを検査する oxlint の JS プラグイン規則。
 */

const DIRECTIVE_COMMENT =
  /^\s*(?:oxlint-disable(?:-next-line)?|eslint-disable(?:-next-line)?|@ts-(?:expect-error|ignore|nocheck))\b/;

const TYPE_WRAPPER_TYPES = new Set([
  "TSAsExpression",
  "TSSatisfiesExpression",
  "TSTypeAssertion",
  "ParenthesizedExpression",
]);

/**
 * JSDoc コメントの本体（`/**` と `*\/` の間の文字列）に、空でない説明の本文があるかを返す。
 * 先頭のタグより前にテキストがあるか、`@description` / `@desc` タグに本文があれば真を返す。
 */
export function hasDocDescription(commentValue) {
  const body = commentValue.startsWith("*")
    ? commentValue.slice(1)
    : commentValue;
  const lines = body
    .split(/\r?\n/u)
    .map((line) => line.replace(/^\s*\*?[ \t]?/u, "").trim());

  for (const line of lines) {
    if (line.length === 0) continue;
    if (line.startsWith("@")) break;
    return true;
  }

  for (const line of lines) {
    if (/^@(?:description|desc)(?:\s+\S.*)/u.test(line)) {
      return true;
    }
  }

  return false;
}

/**
 * 関数式またはアロー関数が、名前の付く宣言・プロパティ・代入・default export に属するなら、
 * コメントを探す対象の AST ノードの候補配列を返す。コールバック等の無名関数なら null を返す。
 */
function resolveNamedFunctionTargets(node) {
  let current = node;
  let parent = current.parent;

  while (parent && TYPE_WRAPPER_TYPES.has(parent.type)) {
    current = parent;
    parent = current.parent;
  }

  if (!parent) return null;

  if (parent.type === "VariableDeclarator" && parent.init === current) {
    const decl = parent.parent;
    if (decl && decl.type === "VariableDeclaration") {
      if (decl.declarations.length === 1) {
        const exportDecl =
          decl.parent &&
          (decl.parent.type === "ExportNamedDeclaration" ||
            decl.parent.type === "ExportDefaultDeclaration")
            ? decl.parent
            : null;
        return exportDecl ? [exportDecl, decl, parent] : [decl, parent];
      }
      return [parent];
    }
    return [parent];
  }

  if (parent.type === "Property" && parent.value === current) {
    return [parent];
  }

  if (parent.type === "PropertyDefinition" && parent.value === current) {
    return [parent];
  }

  if (
    parent.type === "ExportDefaultDeclaration" &&
    parent.declaration === current
  ) {
    return [parent];
  }

  if (parent.type === "AssignmentExpression" && parent.right === current) {
    const stmt =
      parent.parent && parent.parent.type === "ExpressionStatement"
        ? parent.parent
        : null;
    return stmt ? [stmt, parent] : [parent];
  }

  return null;
}

/**
 * 対象ノードの直前に付いた JSDoc コメントを返す。
 * 抑制コメント（`oxlint-disable-next-line` 等）が間にある場合は、その手前までたどる。
 */
function findLeadingJsdoc(sourceCode, targets) {
  for (const target of targets) {
    const comments = sourceCode.getCommentsBefore(target);
    if (!comments || comments.length === 0) continue;

    for (let i = comments.length - 1; i >= 0; i -= 1) {
      const comment = comments[i];
      if (!comment) continue;
      if (comment.type === "Line" && DIRECTIVE_COMMENT.test(comment.value)) {
        continue;
      }
      if (
        comment.type === "Block" &&
        comment.value.startsWith("*") &&
        !comment.value.startsWith("**")
      ) {
        return comment;
      }
      break;
    }
  }

  return null;
}

/**
 * 関数の説明コメント（JSDoc）と本文の有無を検査する規則。
 * 引数に直接渡すコールバック等の無名関数は対象外とし、宣言・変数・プロパティ・代入・メソッドを対象にする。
 */
export const rule = {
  meta: {
    type: "problem",
    docs: {
      description: "関数に説明のコメント（JSDoc）と本文を必須にする",
    },
    schema: [],
    messages: {
      missing: "関数に説明のコメント（/** ... */）を付けてください。",
      emptyDescription: "関数のコメントに説明の本文を書いてください。",
    },
  },
  /** AST を走査して対象関数に JSDoc と説明本文があるか確認する。 */
  create(context) {
    const sourceCode = context.sourceCode;

    /** 対象ノード直前の JSDoc と説明本文を調べ、欠けていれば報告する。 */
    const checkTargets = (reportNode, targets) => {
      const jsdoc = findLeadingJsdoc(sourceCode, targets);
      if (!jsdoc) {
        context.report({ node: reportNode, messageId: "missing" });
        return;
      }
      if (!hasDocDescription(jsdoc.value)) {
        context.report({ node: jsdoc, messageId: "emptyDescription" });
      }
    };

    /** 関数式・アロー関数が名前の付く位置にあるときだけ検査する。 */
    const checkFunctionExpression = (node) => {
      const targets = resolveNamedFunctionTargets(node);
      if (!targets) return;
      checkTargets(node, targets);
    };

    return {
      /** function 宣言（export 付きを含む）を検査する。 */
      FunctionDeclaration(node) {
        const parent = node.parent;
        const targets =
          parent &&
          (parent.type === "ExportNamedDeclaration" ||
            parent.type === "ExportDefaultDeclaration")
            ? [parent, node]
            : [node];
        checkTargets(node, targets);
      },
      /** クラスのメソッド定義を検査する。 */
      MethodDefinition(node) {
        checkTargets(node, [node]);
      },
      /** 名前付き位置にあるアロー関数を検査する。 */
      ArrowFunctionExpression: checkFunctionExpression,
      /** 名前付き位置にある関数式を検査する。 */
      FunctionExpression: checkFunctionExpression,
    };
  },
};
