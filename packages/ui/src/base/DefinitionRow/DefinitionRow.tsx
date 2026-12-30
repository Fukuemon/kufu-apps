import { clsx } from "clsx";
import type * as React from "react";

import styles from "./DefinitionRow.module.css";

/** 行の並べ方。default は見出しを 12rem の列に置き、compact は 6.5rem の列に等幅の小さな見出しを置く。 */
type DefinitionRowLayout = "default" | "compact";

const rowClassName: Record<DefinitionRowLayout, string | undefined> = {
  default: styles["row-default"],
  compact: styles["row-compact"],
};

const termClassName: Record<DefinitionRowLayout, string | undefined> = {
  default: styles["term-default"],
  compact: styles["term-compact"],
};

const valueClassName: Record<DefinitionRowLayout, string | undefined> = {
  default: styles["value-default"],
  compact: styles["value-compact"],
};

type DefinitionRowProps = Omit<React.ComponentProps<"div">, "className"> & {
  term: React.ReactNode;
  layout?: DefinitionRowLayout;
};

/** 説明リストの 1 行。`dl` の中に置き、見出しを `dt`、値を `dd` で出す。 */
function DefinitionRow({
  term,
  children,
  layout = "default",
  ...props
}: DefinitionRowProps) {
  return (
    <div
      data-slot="definition-row"
      className={clsx(styles["root"], rowClassName[layout])}
      {...props}
    >
      <dt className={termClassName[layout]}>{term}</dt>
      <dd className={valueClassName[layout]}>{children}</dd>
    </div>
  );
}

export { DefinitionRow };
export type { DefinitionRowLayout, DefinitionRowProps };
