import { clsx } from "clsx";
import type * as React from "react";

import styles from "./Button.module.css";

/**
 * ボタンの面の種類。default は hover で面を暗い色（action-strong-hover）にする塗りで、cta は問い合わせへの導線の塗りで、面の色を変えない。
 */
type ButtonVariant = "default" | "cta";

/**
 * ボタンの大きさ。default は 48px の高さの汎用のボタンである。
 * cta- の 4 つは、問い合わせへの導線の大きさで、最小の高さは sm が 44px、md が 48px、lg が 52px、hero が 54px である。
 */
type ButtonSize = "default" | "cta-sm" | "cta-md" | "cta-lg" | "cta-hero";

type ButtonStyleOptions = {
  variant?: ButtonVariant | undefined;
  size?: ButtonSize | undefined;
};

const variantClassName: Record<ButtonVariant, string | undefined> = {
  default: styles["variant-default"],
  cta: styles["variant-cta"],
};

// cta- の大きさのうち、リンクで使う 3 つは hover で全体を薄くする。md は送信のボタンで使い、hover で変えない
const sizeClassName: Record<ButtonSize, string | undefined> = {
  default: styles["size-default"],
  "cta-sm": styles["size-cta-sm"],
  "cta-md": styles["size-cta-md"],
  "cta-lg": styles["size-cta-lg"],
  "cta-hero": styles["size-cta-hero"],
};

/** Button と同じ見た目のクラス名を返す。リンクのようにボタンでない要素を、ボタンの見た目にするときに使う。 */
function buttonClassName({
  variant = "default",
  size = "default",
}: ButtonStyleOptions = {}) {
  return clsx(
    styles["root"],
    "focus-ring",
    variantClassName[variant],
    sizeClassName[size],
  );
}

type ButtonProps = Omit<React.ComponentProps<"button">, "className"> &
  ButtonStyleOptions;

/** 操作のボタン。type のデフォルトは button である。 */
function Button({ variant, size, type = "button", ...props }: ButtonProps) {
  return (
    <button
      data-slot="button"
      type={type}
      className={buttonClassName({ variant, size })}
      {...props}
    />
  );
}

export { Button, buttonClassName };
export type { ButtonProps, ButtonSize, ButtonVariant };
