/**
 * stylelint.config.mjs の FOCUS-ONE・MOTION-REDUCE・TEXT-MIN-SIZE の各規則が、
 * 違反を止めて正しい書き方を通すことを検証する。
 * 実行: node --test scripts/lint/stylelint-config.test.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import stylelint from "stylelint";

import config from "../../stylelint.config.mjs";

/**
 * CSS 文字列を stylelint.config.mjs で検査し、警告一覧（rule と text）を返す。
 *
 * @param code 検査対象の CSS 文字列
 * @returns 警告の配列
 */
async function lintCss(code) {
  const result = await stylelint.lint({
    code,
    config,
  });
  const first = result.results[0];
  assert.ok(first, "stylelint の結果が返らなかった");
  return first.warnings.map((w) => ({
    rule: w.rule,
    text: w.text,
    line: w.line,
  }));
}

await test("FOCUS-ONE: フォーカスセレクタ内の outline・box-shadow・border を止める", async () => {
  const warnings = await lintCss(`
    .a:focus-visible {
      outline: 2px solid var(--kufu-color-primary);
    }
    .b:focus {
      box-shadow: 0 0 0 2px var(--kufu-color-primary);
    }
    .c:focus-within {
      border-color: var(--kufu-color-primary);
    }
    .d:focus-within {
      border: 1px solid var(--kufu-color-border);
    }
  `);
  const focusWarnings = warnings.filter((w) => w.rule === "kufu/focus-one");
  assert.equal(focusWarnings.length, 4, JSON.stringify(warnings));
  assert.match(focusWarnings[0].text, /FOCUS-ONE.*outline/);
  assert.match(focusWarnings[1].text, /FOCUS-ONE.*box-shadow/);
  assert.match(focusWarnings[2].text, /FOCUS-ONE.*border-color/);
  assert.match(focusWarnings[3].text, /FOCUS-ONE.*border/);
});

await test("FOCUS-ONE: @media・@supports・入れ子ルール内の宣言を 1 回だけ報告し、二重報告しない", async () => {
  const warnings = await lintCss(`
    .a:focus {
      @media (hover: hover) {
        box-shadow: none;
      }
    }
    .b:focus-visible {
      @supports (display: grid) {
        border-color: var(--kufu-color-primary);
      }
    }
    .c:focus-within {
      & .inner {
        border-top: 1px solid var(--kufu-color-border);
      }
    }
    .d:focus-visible {
      &:focus {
        box-shadow: 0 0 0 2px var(--kufu-color-primary);
      }
    }
  `);
  const focusWarnings = warnings.filter((w) => w.rule === "kufu/focus-one");
  assert.equal(focusWarnings.length, 4, JSON.stringify(warnings));
  assert.match(focusWarnings[0].text, /FOCUS-ONE.*box-shadow/);
  assert.match(focusWarnings[1].text, /FOCUS-ONE.*border-color/);
  assert.match(focusWarnings[2].text, /FOCUS-ONE.*border-top/);
  assert.match(focusWarnings[3].text, /FOCUS-ONE.*box-shadow/);
});

await test("FOCUS-ONE: :is()・:has()・二重否定 :not(:not(:focus-visible)) と枠・影以外の宣言だけのフォーカスセレクタを止める", async () => {
  const warnings = await lintCss(`
    .a:focus-visible {
      color: var(--kufu-color-primary);
    }
    .b:is(:focus, :hover) {
      border-color: var(--kufu-color-primary);
    }
    .c:has(:focus-visible) {
      box-shadow: 0 0 0 1px var(--kufu-color-primary);
    }
    .d:not(:not(:focus-visible)) {
      box-shadow: none;
    }
    .e:is(:focus-within) {
      color: var(--kufu-color-primary);
    }
    .f:has(:focus) {
      border: 1px solid var(--kufu-color-border);
    }
  `);
  assert.equal(warnings.length, 6, JSON.stringify(warnings));
  for (const w of warnings) {
    assert.equal(w.rule, "kufu/focus-one");
    assert.match(w.text, /FOCUS-ONE/);
  }
});

await test("FOCUS-ONE: :not(:focus-visible)・コメント内の :focus・通常の border と box-shadow は通す", async () => {
  const warnings = await lintCss(`
    .backtop {
      border: 1px solid var(--kufu-color-border);
    }
    .backtop:not(:focus-visible) {
      box-shadow: 0 0.5rem 1.5rem var(--kufu-color-shadow-floating);
    }
    .backtop:not(:is(:focus-visible)) {
      box-shadow: none;
    }
    .backtop:hover {
      border-color: var(--kufu-color-primary);
    }
    .commented/* :focus */:hover {
      border: 0;
    }
  `);
  assert.deepEqual(warnings, []);
});

await test("FOCUS-ONE: フォーカスセレクタ外の outline 系プロパティとフォーカストークン参照を止める", async () => {
  const warnings = await lintCss(`
    .a {
      outline: none;
      outline-width: 0;
      outline-offset: 2px;
      color: var(--kufu-color-focus-outline);
      background-color: var(--kufu-color-focus-halo);
    }
  `);
  assert.equal(warnings.length, 5, JSON.stringify(warnings));
  assert.equal(
    warnings.filter((w) => w.rule === "property-disallowed-list").length,
    3,
  );
  assert.equal(
    warnings.filter(
      (w) => w.rule === "declaration-property-value-disallowed-list",
    ).length,
    2,
  );
});

await test("FOCUS-ONE: transition-property の outline-color は通す", async () => {
  const warnings = await lintCss(`
    .input {
      transition-property: color, background-color, border-color, outline-color, text-decoration-color;
    }
  `);
  assert.deepEqual(warnings, []);
});

await test("MOTION-REDUCE: prefers-reduced-motion の media query を止め、通常の media query は通す", async () => {
  const bad = await lintCss(`
    @media (prefers-reduced-motion: reduce) {
      .a {
        animation: none;
      }
    }
    @media (prefers-reduced-motion: no-preference) {
      .b {
        transition: opacity var(--kufu-motion-fast) var(--kufu-ease);
      }
    }
  `);
  assert.equal(bad.length, 2, JSON.stringify(bad));
  for (const w of bad) {
    assert.equal(w.rule, "media-feature-name-disallowed-list");
    assert.match(w.text, /MOTION-REDUCE/);
  }

  const good = await lintCss(`
    @media (min-width: 48rem) {
      .a {
        transition: opacity var(--kufu-motion-fast) var(--kufu-ease);
      }
    }
    @media (hover: hover) {
      .a:hover {
        opacity: 0.9;
      }
    }
  `);
  assert.deepEqual(good, []);
});

await test("TEXT-MIN-SIZE: トークン以外の font-size を止め、セマンティックトークンは通す", async () => {
  const bad = await lintCss(`
    .a {
      font-size: 12px;
    }
    .b {
      font-size: var(--kufu-text-body-font-size, 16px);
    }
  `);
  assert.equal(bad.length, 2, JSON.stringify(bad));
  for (const w of bad) {
    assert.match(w.text, /TEXT-MIN-SIZE/);
  }

  const good = await lintCss(`
    .a {
      font-size: var(--kufu-text-body-font-size);
      line-height: var(--kufu-text-body-line-height);
    }
  `);
  assert.deepEqual(good, []);
});
