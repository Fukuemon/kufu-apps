/** fvsa の 2 つの規則を、oxlint の JS プラグインとして登録する。規則の本体は fvsa-rule.mjs にある。 */
import { roleRule, rule } from "./fvsa-rule.mjs";

export default {
  meta: { name: "fvsa" },
  rules: { "layer-dependencies": rule, "role-files": roleRule },
};
