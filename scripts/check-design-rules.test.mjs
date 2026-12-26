// check-design-rules.mjs が、*.module.css 以外のコードの FOCUS-ONE・MOTION-REDUCE 違反と --doc の ID 欠落を止めることを検証する。
// 実行: node --test scripts/check-design-rules.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const script = fileURLToPath(
  new URL("./check-design-rules.mjs", import.meta.url),
);
const UI = "packages/ui/src";
const SITE = "apps/corporate-site/src";

/** `files` の `{ 相対パス: 中身 }` を一時ディレクトリへ書き出し、`check-design-rules.mjs` を実行する。`TARGETS` の 2 箇所は毎回作る。 */
const run = (files, args = []) => {
  const dir = mkdtempSync(join(tmpdir(), "check-design-rules-"));
  for (const target of [UI, SITE])
    mkdirSync(join(dir, target), { recursive: true });
  for (const [path, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), body);
  }
  return spawnSync(process.execPath, [script, ...args], {
    cwd: dir,
    encoding: "utf8",
  });
};

await test("原則に沿ったコードは 0。focus-ring・focusin・.focus() と *.module.css は対象外", () => {
  const r = run({
    [`${UI}/Button.tsx`]:
      '<button className="focus-ring" onClick={() => el.focus()} />\n',
    [`${SITE}/A.astro`]:
      '<a class="focus-ring" href="/">x</a>\n<script>carousel.addEventListener("focusin", () => el.focus());</script>\n',
    [`${SITE}/A.module.css`]:
      ".a:focus-visible { outline: none; }\n@media (prefers-reduced-motion: reduce) { .a { animation: none; } }\n",
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /2 個のファイル/);
});

await test('共有 CSS の url("focus.svg") と TS のオブジェクトキー outline: は違反にしない', () => {
  const r = run({
    [`${SITE}/styles/base.css`]: '.a { background-image: url("focus.svg"); }\n',
    [`${SITE}/variants.ts`]: 'const variants = { outline: "secondary" };\n',
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /2 個のファイル/);
});

await test("JS・TS・Astro・非 module CSS の prefers-reduced-motion を MOTION-REDUCE で止める", () => {
  const r = run({
    [`${SITE}/a.ts`]:
      'const q = window.matchMedia("(prefers-reduced-motion: reduce)");\n',
    [`${SITE}/b.astro`]:
      '<script>\n  const m = window.matchMedia("(prefers-reduced-motion: reduce)");\n</script>\n',
    [`${SITE}/styles/base.css`]:
      "@media (prefers-reduced-motion: reduce) {\n  .a { animation: none; }\n}\n",
  });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /a\.ts:1: MOTION-REDUCE /);
  assert.match(r.stdout, /b\.astro:2: MOTION-REDUCE /);
  assert.match(r.stdout, /base\.css:1: MOTION-REDUCE /);
  assert.match(r.stdout, /3 か所/);
});

await test("非 module CSS の複合フォーカスセレクタと outline、および TS/TSX の outline とフォーカストークン参照を FOCUS-ONE で止める", () => {
  const r = run({
    [`${SITE}/styles/base.css`]: [
      ".a:focus-visible {",
      "  color: red;",
      "}",
      ".b:focus,",
      ".c:focus-within::after {",
      "  outline: 2px solid black;",
      "}",
      ".d:focus.active:hover {",
      "  box-shadow: none;",
      "}",
      ".e:focus-visible[data-open] {",
      "  border: 0;",
      "}",
      ".f {",
      "  outline: none;",
      "}",
      "",
    ].join("\n"),
    [`${SITE}/script.ts`]: 'el.style.setProperty("outline", "none");\n',
    [`${UI}/Button.stories.tsx`]:
      'const a = "--kufu-color-focus-outline";\nconst b = "--kufu-color-focus-halo";\n',
  });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /base\.css:1: FOCUS-ONE .* \.a:focus-visible$/m);
  assert.match(r.stdout, /base\.css:4: FOCUS-ONE .* \.b:focus$/m);
  assert.match(r.stdout, /base\.css:5: FOCUS-ONE .* \.c:focus-within::after$/m);
  assert.match(r.stdout, /base\.css:6: FOCUS-ONE .* outline:$/m);
  assert.match(r.stdout, /base\.css:8: FOCUS-ONE .* \.d:focus\.active:hover$/m);
  assert.match(
    r.stdout,
    /base\.css:11: FOCUS-ONE .* \.e:focus-visible\[data-open\]$/m,
  );
  assert.match(r.stdout, /base\.css:15: FOCUS-ONE .* outline:$/m);
  assert.match(r.stdout, /script\.ts:1: FOCUS-ONE .* outline$/m);
  assert.match(
    r.stdout,
    /Button\.stories\.tsx:1: FOCUS-ONE .* --kufu-color-focus-outline$/m,
  );
  assert.match(
    r.stdout,
    /Button\.stories\.tsx:2: FOCUS-ONE .* --kufu-color-focus-halo$/m,
  );
  assert.match(r.stdout, /10 か所/);
});

await test("ALLOW_MARK の行は見ず、外した行の数を出す", () => {
  const r = run({
    [`${SITE}/a.ts`]:
      'const q = window.matchMedia("(prefers-reduced-motion: reduce)"); // design-system-allow: JS の動き\n',
    [`${UI}/a.stories.tsx`]:
      'const c = "--kufu-color-focus-outline"; // design-system-allow: テストの比較\n',
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /design-system-allow で外した行: 2/);
});

await test("EXCLUDES（packages/ui/src/styles と tokens）・対象外拡張子・node_modules は読まない", () => {
  const r = run({
    "packages/ui/src/styles/shared.css":
      ".focus-ring:focus-visible { outline: 4px solid var(--kufu-color-focus-outline); }\n@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }\n",
    [`${UI}/tokens/tokens.css`]:
      ":root { --kufu-color-focus-halo: #ffd43d; }\n",
    [`${UI}/notes.md`]: "prefers-reduced-motion\n",
    [`${UI}/node_modules/pkg/index.js`]: '"prefers-reduced-motion"\n',
    [`${UI}/ok.tsx`]: '<button className="focus-ring" />\n',
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /1 個のファイル/);
});

await test("引数のパスだけを読む", () => {
  const r = run(
    {
      [`${UI}/a.ts`]:
        'window.matchMedia("(prefers-reduced-motion: reduce)");\n',
      "app/b.tsx": '<button className="focus-ring" />\n',
    },
    ["app"],
  );
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /1 個のファイル/);
});

const design = fileURLToPath(
  new URL("../packages/ui/DESIGN.md", import.meta.url),
);

await test("--doc に packages/ui の DESIGN.md を渡すと、原則 ID が全て文書にあり 2 で止まらない", () => {
  const r = run({ [`${UI}/a.tsx`]: '<button className="focus-ring" />\n' }, [
    "--doc",
    design,
  ]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.doesNotMatch(r.stderr, /文書に無い原則の ID/);
});

await test("違反のある入力に有効な --doc を付けても終了コード 1 になる。--doc はパスの前でも後でも動作し文書をコードとして読まない", () => {
  const files = {
    "docs/d.md":
      "- `TEXT-MIN-SIZE`\n- `FOCUS-ONE`\n- `MOTION-REDUCE`\n\n`prefers-reduced-motion` は shared.css に置く\n",
    [`${UI}/a.ts`]: 'window.matchMedia("(prefers-reduced-motion: reduce)");\n',
  };
  for (const args of [
    [`${UI}/a.ts`, "--doc", "docs/d.md"],
    ["--doc", "docs/d.md", `${UI}/a.ts`],
    ["--doc", "docs/d.md"],
  ]) {
    const r = run(files, args);
    assert.equal(r.status, 1, args.join(" ") + "\n" + r.stdout + r.stderr);
    assert.match(r.stdout, /a\.ts:1: MOTION-REDUCE /);
    assert.doesNotMatch(r.stdout, /d\.md/);
  }
});

await test("--doc の文書に無い id を出して 2。コードスパンでない語は数えない", () => {
  const r = run(
    {
      "docs/d.md":
        "- `FOCUS-ONE`\n- `MOTION-REDUCE`\n- TEXT-MIN-SIZE は小さい文字\n",
      [`${UI}/a.tsx`]: '<button className="focus-ring" />\n',
    },
    ["--doc", "docs/d.md"],
  );
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, /文書に無い原則の ID: TEXT-MIN-SIZE/);
  assert.doesNotMatch(r.stderr, /文書に無い原則の ID: FOCUS-ONE/);
  assert.equal(r.stdout, "");
});

await test("--doc の文書が読めないか、値が無いときは 2", () => {
  const missing = run({}, ["--doc", "missing.md"]);
  assert.equal(missing.status, 2);
  assert.match(missing.stderr, /読めない: missing\.md/);
  for (const args of [["--doc"], ["--doc", ""]]) {
    const r = run({}, args);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /--doc の次に値が要る/);
  }
});

await test("読めないパスと壊れたシンボリックリンクは 2", () => {
  const missing = run({}, ["missing"]);
  assert.equal(missing.status, 2);
  assert.match(missing.stderr, /読めない: missing/);

  const dir = mkdtempSync(join(tmpdir(), "check-design-rules-"));
  mkdirSync(join(dir, UI), { recursive: true });
  mkdirSync(join(dir, SITE), { recursive: true });
  symlinkSync(join(dir, "nowhere.tsx"), join(dir, UI, "broken.tsx"));
  const broken = spawnSync(process.execPath, [script], {
    cwd: dir,
    encoding: "utf8",
  });
  assert.equal(broken.status, 2, broken.stdout + broken.stderr);
});
