/**
 * ビルドしたサイトの HTML から、画面仕様の対応表（スキル write-screen-spec の screen-map.schema.json の形）を標準出力に出す。
 * agent-harness.json の screens.map_command が呼ぶ。
 *
 * - 古い配信物を読まないように、毎回ビルドする。
 * - `<main>` の中の構成要素は画面の要素、外の構成要素は共通レイアウト（screens.layout）の要素にする。
 * - 親は、`data-element` を持つ最も近い祖先にする。2 段を超える入れ子は祖先の親にまとめ、`data-element-top` を持つ要素には親を持たせない。
 * - `data-repeat` を持つ要素は、値の部分を `{categoryId}` に変えた testid で 1 件にまとめる。
 * - 仕様書の構成要素の表にある名前が HTML に無いときは、失敗する。意図して消したか名前を変えたときは、
 *   `SCREENS_ALLOW_REMOVED=<画面 ID>/<構成要素名>`（複数はカンマ区切り）を渡す。
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { parse, type DefaultTreeAdapterTypes } from "parse5";

import { parseElementsFromScreenMarkdown } from "./helpers/capture-screen-snapshots.mts";
import { readScreens, requireString } from "./screens-config.mts";
import { APP, REPEAT_PLACEHOLDER, ROOT, SCREENS } from "./targets.mts";

type Element = {
  name: string;
  kind: string;
  testid?: string;
  parent?: string;
};

type Region = { elements: Element[]; testids: Set<string> };

/** 構成要素一覧と testid 集合が空の領域オブジェクトを作る。 */
const emptyRegion = (): Region => ({ elements: [], testids: new Set() });

/**
 * HTML の DOM ツリーを再帰走査し、`<main>` 内外に分けて `data-element` と `data-testid` を収集する。
 * `data-repeat` の無い重複や testid 末尾の不一致は例外を投げる。
 */
function collect(
  node: DefaultTreeAdapterTypes.Node,
  regions: { main: Region; layout: Region },
  inMain: boolean,
  ancestor: Element | undefined,
): void {
  let current = ancestor;
  let insideMain = inMain;
  if ("attrs" in node) {
    insideMain ||= node.tagName === "main";
    const region = insideMain ? regions.main : regions.layout;
    const attrs = new Map(node.attrs.map((a) => [a.name, a.value]));
    const repeat = attrs.get("data-repeat");
    let testid = attrs.get("data-testid");
    if (testid !== undefined && repeat !== undefined) {
      if (!testid.endsWith(`-${repeat}`)) {
        throw new Error(
          `data-repeat="${repeat}" の要素の testid「${testid}」が値で終わらない`,
        );
      }
      testid = `${testid.slice(0, -repeat.length)}{${REPEAT_PLACEHOLDER}}`;
    }
    if (testid !== undefined) region.testids.add(testid);

    const name = attrs.get("data-element");
    if (name !== undefined) {
      const parent = attrs.has("data-element-top")
        ? undefined
        : (ancestor?.parent ?? ancestor?.name);
      current = {
        name,
        kind: attrs.get("data-kind") ?? "表示",
        ...(testid === undefined ? {} : { testid }),
        ...(parent === undefined ? {} : { parent }),
      };
      if (!region.elements.some((e) => e.name === name)) {
        region.elements.push(current);
      } else if (repeat === undefined) {
        throw new Error(
          `data-element="${name}" が 2 つ以上ある。繰り返す要素には data-repeat を付ける`,
        );
      }
    }
  }
  if ("childNodes" in node) {
    for (const child of node.childNodes) {
      collect(child, regions, insideMain, current);
    }
  }
}

/** ビルド済み HTML 文字列を解析し、画面領域と共通レイアウト領域の構成要素一覧を返す。 */
function readPage(html: string): { main: Region; layout: Region } {
  const regions = { main: emptyRegion(), layout: emptyRegion() };
  collect(parse(html), regions, false, undefined);
  return regions;
}

/** サイトをビルドして各画面の HTML から対応表を組み立て、仕様書側の構成要素との欠落を検査する。 */
function buildMap(): unknown {
  try {
    execFileSync("pnpm", ["--filter", APP.workspace, "build"], {
      cwd: ROOT,
      stdio: "pipe",
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "stdout" in error &&
      "stderr" in error
    ) {
      process.stderr.write(`${String(error.stdout)}${String(error.stderr)}`);
    }
    throw new Error("サイトのビルドが失敗した", { cause: error });
  }

  const config = readScreens(ROOT);
  const dir = requireString(config, "dir");
  const layoutId = requireString(config, "layout");

  const regions = new Map<string, Region>();
  let layout: Region | undefined;
  for (const screen of SCREENS) {
    if (screen.html === undefined) continue;
    const page = readPage(
      readFileSync(join(ROOT, APP.dist, screen.html), "utf8"),
    );
    regions.set(screen.id, page.main);
    const found = JSON.stringify(page.layout.elements);
    if (layout !== undefined && JSON.stringify(layout.elements) !== found) {
      throw new Error(`${screen.id} の共通レイアウトが、ほかの画面と違う`);
    }
    layout = page.layout;
  }
  if (layout === undefined) throw new Error("読む HTML が無い");
  regions.set(layoutId, layout);

  const allowed = new Set(
    (process.env["SCREENS_ALLOW_REMOVED"] ?? "").split(",").filter(Boolean),
  );
  const missing: string[] = [];
  const screens: Record<string, unknown> = {};
  for (const screen of SCREENS) {
    const region = regions.get(screen.id);
    if (region === undefined) throw new Error(`${screen.id} の要素が無い`);
    const names = new Set(region.elements.map((e) => e.name));
    const spec = readFileSync(join(ROOT, dir, screen.spec), "utf8");
    for (const { name } of parseElementsFromScreenMarkdown(spec)) {
      const key = `${screen.id}/${name}`;
      if (!names.has(name) && !allowed.has(key)) missing.push(key);
    }
    // constraint: 画面の testids には、その画面の HTML にある共通レイアウトの testid も入れる
    const testids =
      screen.id === layoutId
        ? region.testids
        : new Set([...region.testids, ...layout.testids]);
    screens[screen.id] = {
      route: screen.route,
      testids: [...testids].sort(),
      elements: region.elements,
    };
  }
  if (missing.length > 0) {
    throw new Error(
      `仕様書の構成要素が、ビルドした HTML に無い: ${missing.join("、")}`,
    );
  }
  return { version: 1, screens };
}

try {
  process.stdout.write(`${JSON.stringify(buildMap(), null, 2)}\n`);
} catch (error) {
  process.stderr.write(
    `対応表を作れない: ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 2;
}
