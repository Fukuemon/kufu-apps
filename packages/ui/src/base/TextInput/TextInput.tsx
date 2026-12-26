import { clsx } from "clsx";
import type * as React from "react";

import { useFormFieldControl } from "../FormField/FormFieldContext.js";
import styles from "./TextInput.module.css";

type TextInputProps = Omit<React.ComponentProps<"input">, "className">;

/** 1 行の文字の入力欄。誤りの状態は `aria-invalid` で表す。`FormField` の中では、`id` と関連付けの属性を `FormField` から受ける。 */
function TextInput(props: TextInputProps) {
  const control = useFormFieldControl(props);
  return (
    <input
      data-slot="text-input"
      className={clsx(styles["root"], "focus-ring")}
      {...props}
      {...control}
    />
  );
}

export { TextInput };
export type { TextInputProps };
