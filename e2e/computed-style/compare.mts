/**
 * Tailwind CSS から CSS Modules へ移す前と後のビルドで、全ての要素と疑似要素の computed style を比べる。
 * 移行の間だけ置くスクリプトで、移行の段階 8（Tailwind CSS を外す変更）でこのディレクトリごと消す。CI では流さない。
 * 移す変更で何を確かめるかは docs/adr/styling-css-modules.md に、手順は e2e/README.md にある。
 *
 * 使い方:
 *   node e2e/computed-style/compare.mts --save <保存先>
 *     ビルド済みの corporate-site と 2 つの Storybook を、保存先の site、storybook-ui、storybook-corporate にコピーする。
 *   node e2e/computed-style/compare.mts <移す前の保存先> <移した後の保存先> [--only <文字>] [--widths <幅,幅>] [--jobs <数>] [--out <JSON>]
 *     --only は、名前にこの文字を含むページと story だけを比べる。--jobs は同時に比べる数で、既定は 2 である。
 *     --out は違いの一覧の書き出し先で、既定は .ai-out/computed-style/report.json である。
 *
 * 比べるもの: サイトの全てのページと、Storybook の story と MDX のページを、WIDTHS の幅で比べる。
 * 状態は、読み込んだ直後、動きを減らす設定、画面に入ると現れる要素が全て現れた状態、下の端、要素ごとの hover とフォーカス、
 * 開いたメニュー、details の開閉を入れ替えた状態、検索で 1 件も無い状態である。
 * 比べないもの: カスタムプロパティ、::-webkit- で始まる疑似要素、複数の要素を同時に hover した状態、
 * :active、要素を足したり消したりする JavaScript の操作のうち上に無いもの。
 * 画面に入ると現れる要素は、動きを減らす設定で読み込み直して全て現れた状態にする。
 * 要素の margin は、使われた px ではなく、計算値（auto や %）を比べる。理由は probe.mts の createStyleOf にある。
 *
 * 終了コード: 0 は違いが無い、1 は違いがある、2 は引数か保存先が正しくないか、ページを開けない
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";

import { chromium } from "@playwright/test";
import type { Browser, CDPSession, Page } from "@playwright/test";

import {
  createPathOf,
  createStyleOf,
  findHosts,
  forcePseudoState,
  readDeclarations,
  readDigests,
  settle,
} from "./probe.mts";
import type { PathOf, StyleOf } from "./probe.mts";
import { serve } from "./serve.mts";
import type { StaticServer } from "./serve.mts";

const REPOSITORY = resolve(import.meta.dirname, "../..");
/** 比べるビルドと、その成果物の場所。 */
const BUILDS = [
  { name: "site", from: "apps/corporate-site/dist" },
  { name: "storybook-ui", from: "packages/ui/storybook-static" },
  { name: "storybook-corporate", from: "apps/corporate-site/storybook-static" },
] as const;
/** 画面の幅の段（640、760、768、1024、1280、1536）の 1px 手前と段の幅、それに一番狭い画面の幅。 */
const WIDTHS = [
  375, 639, 640, 759, 760, 767, 768, 1023, 1024, 1279, 1280, 1535, 1536,
];
const HEIGHT = 900;
const DETAILS_PER_STATE = 20;

/** 比べる 1 つのページか story。path は配信するサーバーのパス。 */
type Target = {
  build: string;
  name: string;
  path: string;
  kind: "page" | "story" | "docs";
};

/** 1 つの要素の 1 つのプロパティの違い。 */
type Difference = {
  target: string;
  width: number;
  state: string;
  element: string;
  property: string;
  before: string;
  after: string;
};

type Side = {
  page: Page;
  cdp: CDPSession;
  url: string;
  pathOf: PathOf;
  styleOf: StyleOf;
};

type Result = {
  reads: number;
  mismatched: number;
  details: Difference[];
  /** 前と後の CSS のファイルの中身が全て同じビルドの名前。 */
  identicalBuilds: string[];
};

/**
 * 引数を読み、保存か比較を実行する。
 * 引数の誤り、保存先の不足、ページを開けないときは、終了コード 2 で終わる。
 */
async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      save: { type: "string" },
      only: { type: "string" },
      widths: { type: "string" },
      jobs: { type: "string", default: "2" },
      out: { type: "string", default: ".ai-out/computed-style/report.json" },
    },
  });
  if (values.save !== undefined) {
    save(values.save);
    return;
  }
  const [before, after, ...rest] = positionals;
  const widths = values.widths?.split(",").map(Number) ?? WIDTHS;
  const jobs = Number(values.jobs);
  if (!before || !after || rest.length > 0) {
    throw new Error("移す前と後の保存先を 1 つずつ渡す");
  }
  if (![...widths, jobs].every((n) => Number.isInteger(n) && n > 0)) {
    throw new Error("--widths と --jobs には、1 以上の整数を渡す");
  }

  const targets = listTargets(before, after).filter((target) =>
    `${target.build} ${target.name}`.includes(values.only ?? ""),
  );
  if (targets.length === 0) throw new Error("比べるページと story が無い");

  const result = await compare(before, after, targets, widths, jobs);
  report(result, values.out);
}

/** ビルドの成果物を保存先にコピーする。成果物が無いか、保存先が空でなければ失敗する。 */
function save(destination: string): void {
  for (const { name, from } of BUILDS) {
    const source = join(REPOSITORY, from);
    if (!existsSync(source)) {
      throw new Error(
        `${from} が無い。pnpm build と pnpm storybook:build を先に流す`,
      );
    }
    if (existsSync(join(destination, name))) {
      throw new Error(`${join(destination, name)} が既にある`);
    }
    cpSync(source, join(destination, name), { recursive: true });
  }
  console.log(`保存した: ${relative(".", destination)}`);
}

/** 2 つの保存先のページと story の一覧を作る。片方にしか無いものがあれば失敗する。 */
function listTargets(before: string, after: string): Target[] {
  /** 1 つの保存先にある、全てのビルドのページと story の一覧を返す。ビルドのディレクトリが無ければ失敗する。 */
  const targetsIn = (root: string): Target[] =>
    BUILDS.flatMap(({ name }) => {
      const directory = join(root, name);
      if (!existsSync(directory)) throw new Error(`${directory} が無い`);
      return name === "site"
        ? listPages(directory)
        : listStories(name, directory);
    });
  const beforeTargets = targetsIn(before);
  const afterTargets = targetsIn(after);
  /** ビルドの名前とページの名前を合わせた、照合のキーの集合を返す。 */
  const keys = (targets: Target[]) =>
    new Set(targets.map((target) => `${target.build} ${target.name}`));
  const beforeKeys = keys(beforeTargets);
  const afterKeys = keys(afterTargets);
  const onlyOne = [...beforeKeys, ...afterKeys].filter(
    (key) => !beforeKeys.has(key) || !afterKeys.has(key),
  );
  if (onlyOne.length > 0) {
    throw new Error(`片方にしか無いページか story: ${onlyOne.join(", ")}`);
  }
  return beforeTargets;
}

/** サイトのビルドの HTML から、ページの一覧を作る。 */
function listPages(directory: string): Target[] {
  return readdirSync(directory, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".html"))
    .sort()
    .map((file) => {
      const path = `/${file.replace(/(^|\/)index\.html$/, "$1")}`;
      return { build: "site", name: path, path, kind: "page" };
    });
}

/** Storybook の index.json から、story と MDX のページの一覧を作る。自動で作る docs のページは story と重なるので除く。 */
function listStories(build: string, directory: string): Target[] {
  const index: unknown = JSON.parse(
    readFileSync(join(directory, "index.json"), "utf8"),
  );
  if (!isRecord(index) || !isRecord(index["entries"])) {
    throw new Error(`${directory}/index.json の形が想定と違う`);
  }
  return Object.values(index["entries"]).flatMap((entry) => {
    if (!isRecord(entry) || typeof entry["id"] !== "string") return [];
    const tags = Array.isArray(entry["tags"]) ? entry["tags"] : [];
    const kind = entry["type"] === "docs" ? "docs" : "story";
    if (kind === "docs" && tags.includes("autodocs")) return [];
    const path = `/iframe.html?id=${entry["id"]}&viewMode=${kind}`;
    return [{ build, name: entry["id"], path, kind }];
  });
}

/** プロパティを読める、null でないオブジェクトかを判定する。配列も true になる。 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** ディレクトリの CSS のファイルの中身を、並べ替えて返す。ファイルの名前は見ない。 */
function readStyleSheets(directory: string): string[] {
  return readdirSync(directory, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(join(directory, file), "utf8"))
    .sort();
}

/** CSS のファイルがあり、前と後で中身が全て同じかを返す。 */
function hasSameStyleSheets(before: string, after: string): boolean {
  const first = readStyleSheets(before);
  const second = readStyleSheets(after);
  return (
    first.length > 0 &&
    first.length === second.length &&
    first.every((content, index) => content === second[index])
  );
}

/** 配信を始め、全てのページと story を全ての幅で比べる。 */
async function compare(
  before: string,
  after: string,
  targets: Target[],
  widths: number[],
  jobs: number,
): Promise<Result> {
  const servers = new Map<string, Record<"before" | "after", StaticServer>>(
    await Promise.all(
      BUILDS.map(
        async ({ name }) =>
          [
            name,
            {
              before: await serve(join(before, name)),
              after: await serve(join(after, name)),
            },
          ] as const,
      ),
    ),
  );
  /** 全ての配信を終える。 */
  const closeServers = () => {
    for (const server of servers.values()) {
      server.before.close();
      server.after.close();
    }
  };
  const browser = await chromium.launch().catch((error: unknown) => {
    closeServers();
    throw error;
  });
  const result: Result = {
    reads: 0,
    mismatched: 0,
    details: [],
    identicalBuilds: BUILDS.map(({ name }) => name).filter(
      (name) =>
        targets.some((target) => target.build === name) &&
        hasSameStyleSheets(join(before, name), join(after, name)),
    ),
  };
  const queue = targets.flatMap((target) =>
    widths.map((width) => ({ target, width })),
  );
  const total = queue.length;
  let done = 0;
  /** queue が空になるまで、ページと幅の組を 1 つずつ取り出して比べる。 */
  const worker = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const server = servers.get(job.target.build);
      if (!server) throw new Error(`配信の無いビルド: ${job.target.build}`);
      await compareTarget(
        browser,
        job.target,
        job.width,
        [
          server.before.origin + job.target.path,
          server.after.origin + job.target.path,
        ],
        result,
      );
      done += 1;
      if (done % 50 === 0 || done === total) {
        console.log(`${done}/${total} 違い ${result.mismatched}`);
      }
    }
  };
  try {
    await Promise.all(Array.from({ length: jobs }, worker));
  } finally {
    await browser.close();
    closeServers();
  }
  return result;
}

/** 1 つのページか story を 1 つの幅で開き、全ての状態を比べる。違いは result に足す。 */
async function compareTarget(
  browser: Browser,
  target: Target,
  width: number,
  urls: [string, string],
  result: Result,
): Promise<void> {
  const roots = {
    page: ["body"],
    story: ["#storybook-root"],
    docs: ["#storybook-docs"],
  }[target.kind];
  const context = await browser.newContext({
    viewport: { width, height: HEIGHT },
  });
  /** 1 つのビルドのページを開き、CDP のセッションと、ページの中で使う関数を用意する。 */
  const open = async (url: string): Promise<Side> => {
    const page = await context.newPage();
    await openPage(page, url, target.kind);
    const cdp = await context.newCDPSession(page);
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");
    return {
      page,
      cdp,
      url,
      pathOf: await createPathOf(page),
      styleOf: await createStyleOf(page),
    };
  };

  try {
    const [before, after] = await Promise.all([open(urls[0]), open(urls[1])]);
    /** 移す前と後の両方に、同じ操作を同時に行う。 */
    const both = async (action: (side: Side) => Promise<unknown>) => {
      await Promise.all([action(before), action(after)]);
    };
    /** 遷移を終わらせてから、両方の要素の要約を読む。scope は読む範囲のパスで、null は全体である。 */
    const digestBoth = async (scope: string | null) => {
      await both(({ page }) => settle(page));
      return Promise.all([
        readDigests(
          before.page,
          before.pathOf,
          before.styleOf,
          roots,
          scope,
        ).then((digests) => new Map(digests)),
        readDigests(after.page, after.pathOf, after.styleOf, roots, scope).then(
          (digests) => new Map(digests),
        ),
      ]);
    };
    /** 今の状態を両方で読んで比べ、違いを result に足す。state は違いの一覧に出す状態の名前である。 */
    const read = async (state: string, scope: string | null = null) => {
      let [first, second] = await digestBoth(scope);
      const same =
        first.size === second.size &&
        [...first].every(([key, hash]) => second.get(key) === hash);
      if (!same) {
        // limit: 通知の遅れで読み取りの直前に遷移が始まることがあるので、違うときは 1 回だけ待って読み直す。直す条件: 同じビルドの比較で違いが出たとき
        await both(({ page }) => page.waitForTimeout(500));
        [first, second] = await digestBoth(scope);
      }
      result.reads += 1;
      const keys = new Set([...first.keys(), ...second.keys()]);
      let detailed = 0;
      for (const key of keys) {
        if (first.get(key) === second.get(key)) continue;
        result.mismatched += 1;
        if (detailed >= DETAILS_PER_STATE) continue;
        detailed += 1;
        const [left, right] = await Promise.all([
          readDeclarations(before.page, before.styleOf, key),
          readDeclarations(after.page, after.styleOf, key),
        ]);
        const difference = {
          target: `${target.build} ${target.name}`,
          width,
          state,
          element: key.trim(),
        };
        if (!left || !right) {
          result.details.push({
            ...difference,
            property: "(要素)",
            before: left ? "ある" : "無い",
            after: right ? "ある" : "無い",
          });
          continue;
        }
        for (const property of new Set([
          ...Object.keys(left),
          ...Object.keys(right),
        ])) {
          if (left[property] === right[property]) continue;
          result.details.push({
            ...difference,
            property,
            before: left[property] ?? "",
            after: right[property] ?? "",
          });
        }
      }
    };

    const tried = new Set<string>();
    /** hover とフォーカスを 1 要素ずつ当てて比べる。同じページと幅で当てた要素は飛ばすが、summary と [aria-expanded] の要素は状態ごとに当てる。state は状態の名前の前置きである。 */
    const interact = async (state: string) => {
      const [first, second] = await Promise.all(
        [before, after].map(({ page, pathOf }) =>
          findHosts(page, pathOf, roots),
        ),
      );
      if (!first || !second) return;
      const toggles = new Set([...first.toggles, ...second.toggles]);
      const cases = [
        { pseudo: "hover", self: ["hover"], ancestors: ["hover"] },
        {
          pseudo: "focus",
          self: ["focus", "focus-visible", "focus-within"],
          ancestors: ["focus-within"],
        },
      ] as const;
      for (const { pseudo, self, ancestors } of cases) {
        for (const path of new Set([...first[pseudo], ...second[pseudo]])) {
          const key = `${toggles.has(path) ? state : ""}${pseudo} ${path}`;
          if (tried.has(key)) continue;
          tried.add(key);
          const releases = await Promise.all(
            [before, after].map(({ cdp }) =>
              forcePseudoState(cdp, path, [...self], [...ancestors]),
            ),
          );
          const parent = path.slice(0, path.lastIndexOf(">"));
          await read(
            `${state}${pseudo} ${path}`,
            parent.includes(">") ? parent : path,
          );
          await Promise.all(releases.map((release) => release()));
          await both(({ page }) => settle(page));
        }
      }
    };

    await read("load");

    // constraint: 現れる動きは IntersectionObserver の通知の順で結果が変わるので、動きを減らす設定で読み込み直して全て現れた状態にする(2026-12-25 に、同じビルドの比較で通知の時機により違いが出ることを確認)
    await both(async (side) => {
      await side.page.emulateMedia({ reducedMotion: "reduce" });
      await openPage(side.page, side.url, target.kind);
      side.pathOf = await createPathOf(side.page);
      side.styleOf = await createStyleOf(side.page);
    });
    await read("reduced-motion");
    await both(({ page }) =>
      page.emulateMedia({ reducedMotion: "no-preference" }),
    );
    await read("revealed");
    await both(({ page }) => scrollTo(page, Number.MAX_SAFE_INTEGER));
    await read("bottom");
    await both(({ page }) => scrollTo(page, 0));
    await interact("");

    const toggle = '[aria-controls][aria-expanded="false"]';
    if (await before.page.locator(toggle).first().isVisible()) {
      await both(({ page }) =>
        page.locator(toggle).first().dispatchEvent("click"),
      );
      await read("menu");
      await interact("menu ");
      // constraint: Storybook では Astro の <script> が動かず、ボタンを押してもメニューは開かない。開いた側だけを閉じる(2026-12-25 に story common-siteheader の幅 375 の比較で確認)
      await both(async ({ page }) => {
        const opened = page
          .locator('[aria-controls][aria-expanded="true"]')
          .first();
        if ((await opened.count()) > 0) await opened.dispatchEvent("click");
      });
    }

    if ((await before.page.locator("details").count()) > 0) {
      /** 全ての details の開閉を入れ替える。 */
      const flip = (page: Page) =>
        page.evaluate(() => {
          for (const details of document.querySelectorAll("details")) {
            details.open = !details.open;
          }
        });
      await both(({ page }) => flip(page));
      await read("details");
      await interact("details ");
      await both(({ page }) => flip(page));
    }

    const search = 'input[type="search"]';
    if (await before.page.locator(search).first().isVisible()) {
      await both(({ page }) =>
        page.locator(search).first().fill("zz-no-match"),
      );
      await read("search-empty");
    }
  } finally {
    await context.close();
  }
}

/** ページを開き、描画、画像の読み込み、story の play が落ち着くまで待つ。 */
async function openPage(
  page: Page,
  url: string,
  kind: Target["kind"],
): Promise<void> {
  const response = await page.goto(url, { waitUntil: "networkidle" });
  if (!response?.ok()) throw new Error(`開けない: ${url}`);
  if (kind !== "page") {
    await page.waitForSelector(
      "body.sb-show-main, body.sb-show-errordisplay, body.sb-show-nopreview",
    );
    if (!(await page.locator("body.sb-show-main").count())) {
      throw new Error(`Storybook が描画に失敗した: ${url}`);
    }
    if (kind === "docs") await page.waitForSelector("#storybook-docs *");
    if (kind === "story") {
      // constraint: Storybook 10.6 は play が終わる前に sb-show-main を付ける。描画の段階が finished になるまで待つ(2026-12-25 にカルーセルの story の幅 767 の同じビルドの比較と、ビルドの描画の段階の順で確認)
      await page.waitForFunction(
        'window.__STORYBOOK_PREVIEW__?.currentRender?.phase === "finished"',
      );
    }
  }
  await page.evaluate(async () => {
    await new Promise<void>((done) => {
      let timer = window.setTimeout(finish, 200);
      const observer = new MutationObserver(() => {
        window.clearTimeout(timer);
        timer = window.setTimeout(finish, 200);
      });
      /** DOM の監視を止めて、待ちを終える。 */
      function finish() {
        observer.disconnect();
        done();
      }
      observer.observe(document.body, {
        attributes: true,
        childList: true,
        subtree: true,
      });
    });
    await Promise.all(
      Array.from(document.images, async (image) => {
        image.loading = "eager";
        await image.decode().catch(() => {});
      }),
    );
  });
  await settle(page);
}

/**
 * 指定の位置へ送り、IntersectionObserver の通知が届くまで待つ。
 * 描画を 2 回待ってから、さらに 100 ミリ秒待つ。
 */
async function scrollTo(page: Page, top: number): Promise<void> {
  await page.evaluate(async (position) => {
    window.scrollTo({ top: position, behavior: "instant" });
    await new Promise((done) =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => window.setTimeout(done, 100)),
      ),
    );
  }, top);
}

/** 違いの一覧を JSON に書き出し、件数と先頭の違いを出す。違いがあれば終了コードを 1 にする。 */
function report(result: Result, out: string): void {
  mkdirSync(dirname(resolve(out)), { recursive: true });
  writeFileSync(resolve(out), `${JSON.stringify(result, null, 2)}\n`);
  for (const d of result.details.slice(0, 20)) {
    console.log(
      `${d.target} ${d.width}px [${d.state}] ${d.element} ${d.property}: ${d.before} -> ${d.after}`,
    );
  }
  console.log(
    `${result.reads} 回読み、違いのある要素は ${result.mismatched} 件。詳細: ${out}`,
  );
  if (result.identicalBuilds.length > 0) {
    console.log(
      `同じビルドを比べている（前と後の CSS が全て同じ）: ${result.identicalBuilds.join(", ")}`,
    );
  }
  if (result.mismatched > 0) process.exitCode = 1;
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 2;
}
