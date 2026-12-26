import { clsx } from "clsx";
import type * as React from "react";

import styles from "./Divider.module.css";

type DividerProps = Omit<
  React.ComponentProps<"hr">,
  "className" | "children"
> & {
  /** 線の向き。vertical は、横に並べた要素の間に、親の高さの縦の線を引く。 */
  orientation?: "horizontal" | "vertical";
};

/** 内容の区切りの線。 */
function Divider({ orientation = "horizontal", ...props }: DividerProps) {
  return (
    <hr
      data-slot="divider"
      aria-orientation={orientation}
      className={clsx(
        styles["root"],
        orientation === "horizontal"
          ? styles["horizontal"]
          : styles["vertical"],
      )}
      {...props}
    />
  );
}

export { Divider };
export type { DividerProps };
