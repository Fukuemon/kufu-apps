import { clsx } from "clsx";
import type * as React from "react";

import styles from "./Tag.module.css";

/** 印の大きさ。default は 30px の高さで、sm は入力の項目の横に置く小さな印である。 */
type TagSize = "default" | "sm";

/** 印の色の意味。default は主の色の塗りで、required は必須の印、optional は任意の印である。 */
type TagTone = "default" | "required" | "optional";

const sizeClassName: Record<TagSize, string | undefined> = {
  default: styles["size-default"],
  sm: styles["size-sm"],
};

const toneClassName: Record<TagTone, string | undefined> = {
  default: styles["tone-default"],
  required: styles["tone-required"],
  optional: styles["tone-optional"],
};

type TagProps = Omit<React.ComponentProps<"span">, "className"> & {
  size?: TagSize;
  tone?: TagTone;
};

/** 事業の分類や入力の項目に添える、短い文字の印。 */
function Tag({ size = "default", tone = "default", ...props }: TagProps) {
  return (
    <span
      data-slot="tag"
      className={clsx(styles["root"], toneClassName[tone], sizeClassName[size])}
      {...props}
    />
  );
}

export { Tag };
export type { TagProps, TagSize, TagTone };
