import { clsx } from "clsx";
import type * as React from "react";

import { useFormFieldControl } from "../FormField/FormFieldContext.js";
import styles from "./Select.module.css";

type SelectProps = Omit<
  React.ComponentProps<"select">,
  "className" | "multiple"
>;

/**
 * 決まった選択肢から 1 つを選ぶ欄。ブラウザの `select` を使い、標準の矢印を消して、右に矢印の印を置く。
 * 選択肢は `option` を `children` に渡す。値が空の `option` を選んでいる間は、文字を補足の色で出す。
 * 幅は親の幅いっぱいに広がる。誤りの状態は `aria-invalid` で表す。`FormField` の中では、`id` と関連付けの属性を `FormField` から受ける。
 */
function Select({ children, ...props }: SelectProps) {
  const control = useFormFieldControl(props);
  return (
    <span data-slot="select" className={styles["root"]}>
      <select
        className={clsx(styles["control"], "focus-ring")}
        {...props}
        {...control}
      >
        {children}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={styles["icon"]}
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </span>
  );
}

export { Select };
export type { SelectProps };
