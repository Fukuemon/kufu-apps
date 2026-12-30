import { clsx } from "clsx";
import type * as React from "react";

import { useFormFieldControl } from "../FormField/FormFieldContext.js";
import styles from "./Textarea.module.css";

type TextareaProps = Omit<React.ComponentProps<"textarea">, "className">;

/** 複数行の文字の入力欄。高さは内容に合わせて伸びる。誤りの状態は `aria-invalid` で表す。`FormField` の中では、`id` と関連付けの属性を `FormField` から受ける。 */
function Textarea(props: TextareaProps) {
  const control = useFormFieldControl(props);
  return (
    <textarea
      data-slot="textarea"
      className={clsx(styles["root"], "focus-ring")}
      {...props}
      {...control}
    />
  );
}

export { Textarea };
export type { TextareaProps };
