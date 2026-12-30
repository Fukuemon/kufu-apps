/** リポジトリ独自の oxlint 規則を JS プラグインとして登録する。 */
import { rule as requireFunctionDoc } from "./require-function-doc.mjs";

export default {
  meta: { name: "kufu" },
  rules: { "require-function-doc": requireFunctionDoc },
};
