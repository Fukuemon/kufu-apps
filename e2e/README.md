# @kufu/e2e

`pnpm e2e` と `pnpm vrt:route` が読む Playwright の workspace。取り決めは [context/testing.md](../context/testing.md) と [context/testing/e2e.md](../context/testing/e2e.md) が持ち、食い違ったらそちらに従う。  
ADR: [E2E のテストのコードを層に分けて書き、ページ単位の Page Object をやめる](../docs/adr/e2e-test-code-layers.md)  
ADR: [E2E をルートの e2e/ に置いたまま、workspace の package にする](../docs/adr/e2e-workspace-at-root.md)

## 構成

```text
e2e/
├── package.json          # @kufu/e2e。e2e、screens:capture、vrt:route:run、check、typecheck の script
├── playwright.config.ts  # project は e2e、screens、route-vrt
├── screens/              # 画面仕様書の対応表と撮影
├── lint/                 # 書き方の規則（e2e-authoring-rule.mjs）と、oxlint に読ませる plugin.mjs
├── tsconfig.json
├── tests/
│   ├── specs/<機能>/<振る舞い>.e2e.ts
│   └── selectors/        # role、文言、CSS のセレクタでの指し方
├── computed-style/       # 移行の間だけ置く、computed style の比較
└── corporate-site/       # route の VRT（route-vrt.spec.ts）と baseline
```

E2E のテストのコードは `packages/*` に置かない。

## 層

- `specs/` は、確認と、1 本か 2 本の spec だけが使う操作を持つ。領域は `data-testid` で拾い、spec に直接書く。
- `selectors/` は、role、文言、CSS のセレクタでの指し方を、ページを引数に取る関数で持つ。
- Page Object のクラスは作らない。
- 層の分け方と規則が止める書き方は、[context/testing/e2e.md](../context/testing/e2e.md) とスキル write-e2e-test にある。

## E2E が担うジャーニー

ジャーニーの定義は、[コーポレートサイトの Design Doc](../apps/corporate-site/DesignDoc.md#e2e-が担うジャーニー) にある。

## VRT

route の VRT は [README.md](../README.md) の「route 側」のセクションにある。

## computed style の比較

`computed-style/compare.mts` は、画面とコンポーネントを `.module.css` に移す変更で、移す前と後のビルドの computed style を比べる。
VRT が撮らない状態と幅の違いを見つけるためのもので、CI では流さない。移行の後の別の pull request で、ディレクトリごと消す。

1. 移す前のコミットでビルドし、成果物を保存する。
2. 移した後のコミットで同じようにビルドし、別の保存先に保存する。
3. 2 つの保存先を比べる。

```sh
pnpm build
pnpm storybook:build
node e2e/computed-style/compare.mts --save .ai-out/computed-style/before
# 移した後のコミットで、もう一度ビルドする
node e2e/computed-style/compare.mts --save .ai-out/computed-style/after
node e2e/computed-style/compare.mts .ai-out/computed-style/before .ai-out/computed-style/after
```

`--save` は、保存先に前の成果物が残っていると失敗する。
全ページと全 story を比べると時間がかかるので、直している間は `--only` と `--widths` で絞る。

```sh
node e2e/computed-style/compare.mts <移す前> <移した後> --only /contact --widths 375,1280
```

違いがあると終了コード 1 で終わり、`.ai-out/computed-style/report.json` に要素、状態、プロパティ、前後の値を書き出す。
要素はタグと順番で対応させるので、DOM の構造を変えた箇所は、要素の増減として出る。
要素の `margin` は、使われた px ではなく、計算値を比べる。`mx-auto` の値は `auto` と出る。
Chromium の `getComputedStyle` が、`auto` の `margin` に `0px` を返すことがあるためである。
`:active` は比べない。
比べる状態と比べないものは、スクリプトの先頭の説明にある。
