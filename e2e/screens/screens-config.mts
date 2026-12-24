/**
 * agent-harness.json の screens の値を、型を確かめてから読む。対応表（screen-map.mts）と撮影（screens.capture.ts）が使う。
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * agent-harness.json の screens を、名前と値の対で返す。
 * ファイルを JSON として読めないときと、screens がオブジェクトでないときは失敗する。
 */
export function readScreens(root: string): Map<string, unknown> {
  const harness: unknown = JSON.parse(
    readFileSync(join(root, "agent-harness.json"), "utf8"),
  );
  if (
    typeof harness === "object" &&
    harness !== null &&
    "screens" in harness &&
    typeof harness.screens === "object" &&
    harness.screens !== null
  ) {
    return new Map(Object.entries(harness.screens));
  }
  throw new Error("agent-harness.json の screens がオブジェクトでない");
}

/** screens の値を文字列として返す。値が無いか、文字列でないときは失敗する。 */
export function requireString(
  screens: Map<string, unknown>,
  key: string,
): string {
  const value = screens.get(key);
  if (typeof value === "string") return value;
  throw new Error(`agent-harness.json の screens.${key} が文字列でない`);
}
