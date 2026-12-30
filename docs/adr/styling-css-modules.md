# 画面とコンポーネントの見た目を CSS Modules で書き、Tailwind CSS を外す

## 決定

- `packages/ui` の React と corporate-site の Astro のコンポーネントの見た目を、コンポーネントの隣の `.module.css` に書く。Astro の `<style>` は使わない。
- class の組み立ては、React では `clsx`、Astro では `class:list` を続ける。
- 1 つの要素に付ける class は、1 つの `.module.css` から取る。同じファイルの class は、いくつ付けてもよい。
  - ほかに付けてよいのは、暗い面の `.surface-inverse` のような、`packages/ui` の共有の CSS の class だけにする。
- `.module.css` のセレクタは、そのコンポーネントが描く要素だけを指す。
  - `:global()`、id、`data-testid` をセレクタに書かない。
  - 親が子の見た目を変えるときは、子の props に変種を足す。
- JavaScript が切り替える状態は、class ではなく属性で表す。
  - 意味の合う HTML か ARIA の属性（`hidden`、`open`、`aria-expanded` など）があれば、それを使う。
  - なければ `data-<状態>="true"` にする。
- 要素の初期化の CSS は `packages/ui` に 1 つ持ち、app と 2 つの Storybook が同じものを読む。中身は、今使っている Tailwind CSS の preflight からコピーし、ライセンスの表示を残す。
- フォーカスの表示、動きを減らす設定での止め方、見出しの折り返しも、`packages/ui` の共有の CSS の 1 か所に置く。
- site の演出の keyframes、画面に入ったときの現れ方、アンカーの位置は、app の共有の CSS に置く。
- `.module.css` から app の共有の CSS にある keyframes を参照するときは、`animation` の値に `global(<名前>)` と書く。
- 共有の CSS は `@layer` に入れ、`packages/ui/src/styles/global.css` で `@layer theme, base, components, utilities;` の順を明示する。`.module.css` は `@layer` の外に書く。
  - `tokens.css` と `surface-inverse.css` は CSS 変数の定義だけを持つため、`@layer` の外に置く。
  - 例外として、`apps/corporate-site/src/styles/components.css` の `[data-reveal]` は `@layer` の外に置く。`@layer` に入れると `.module.css` の `opacity` や `transition` が `[data-reveal]` に勝ち、見た目と遷移が変わるため。
- 画面の幅の段は、media query に値で書く。使える値は stylelint の設定に並べ、並べた値のほかを違反にする。並べるのは、今の画面が使う幅だけにする。
- CSS のチェックは stylelint で、TypeScript と Astro のチェックは oxlint で行う。
  - `*.module.css` の文字の大きさ、フォーカス（`FOCUS-ONE`）、動きを減らす設定（`MOTION-REDUCE`）の原則は stylelint で止める。`*.module.css` 以外のコード（JS、TS、Astro、共有の CSS）のチェックと `DESIGN.md` の原則 ID の確認は `scripts/check-design-rules.mjs` で行う。

## 理由（Why）

- 今は、utility で書けない見た目を app の 1 つの CSS に書いていて、1 つの要素の見た目が 2 か所に分かれている。`.module.css` に集めると、コンポーネントの見た目を 1 つのファイルで読める。
- `.module.css` の class はファイルごとに別の名前になるので、ほかのコンポーネントの見た目を意図せず変えない。
- 状態を属性で表すと、ファイルごとに変わる class の名前を JavaScript と E2E が知らずに済む。
- preflight がなくなると、全ての要素の余白、枠、文字の初期値が変わる。
- `@layer` の外の CSS は、詳細度にかかわらず `@layer` の中の CSS より優先される。移したコンポーネントの見た目が、残っている utility に負けない。
- 今の画面には、`@layer` の外の CSS に負けて働いていない utility がある。名前のとおりに書き写すと、下線や hover の色が現れる。
- VRT が撮るのは、決まった幅の、動きを減らした状態だけである。メニューを開いた状態、リンクの hover、段の境の幅での崩れは、VRT の差分に出ない。

## 捨てた案とトレードオフ

- **Tailwind CSS を続ける案:** 疑似要素と、状態を組み合わせた見た目が app の CSS に残り、見た目が 2 か所に分かれたままになるため採らない。
- **Astro のコンポーネントだけ、scoped の `<style>` で書く案:** `packages/ui` と書き方が分かれ、CSS のチェックの対象も分かれるため採らない。
- **状態の class を `:global()` で指す案:** 名前がほかのコンポーネントと重なりうる class が残るため採らない。
- **`.module.css` も `@layer` に入れる案:** 全てのファイルに `@layer` を書くことになり、書き忘れたファイルだけ優先順位が変わるため採らない。
- **preflight を `tailwindcss` のパッケージから読み続ける案:** 初期化のためだけに Tailwind CSS の依存と変換が残るため採らない。
- **公開されている別の reset を使う案:** 初期値が preflight と違い、見た目が変わるため採らない。
- **画面の幅をトークンの CSS 変数で持つ案:** media query の条件は CSS 変数を読めないため採らない。
- **画面の幅を `@custom-media` で持つ案:** 名前を値に替える変換を、ビルドに足すことになるため採らない。
- **全てのコンポーネントを 1 度に移す案:** 見た目の差分が出たときに、原因のコンポーネントを絞れないため採らない。
- **受け入れた制約:** 画面の幅の値を、それぞれの CSS に繰り返し書く。
- **受け入れた制約:** コピーした初期化の CSS には、Tailwind CSS の修正が自動で入らない。
- **受け入れた制約:** 共有の CSS は `.module.css` のチェックの対象に入らないので、レビューで確認する。

## 見直す条件

- `@custom-media` を主要なブラウザが変換なしで読めるようになったとき。

## 関連

- [デザイントークンを、JSON を正とする 2 つの層で持つ](design-tokens-json-source.md)
- [packages/ui のコンポーネントを、ネイティブの要素と clsx で書いた Base と Case にする](ui-components-native-elements.md)
- [VRT を story と route の 2 系統で導入する](visual-regression-testing-policy.md)
- [テストの書き方の規則を、ESLint を入れずに oxlint の JS プラグインで流す](oxlint-js-plugin-for-e2e-authoring-rule.md)
- 出典: [Tailwind CSS の Preflight](https://tailwindcss.com/docs/preflight)
- 出典: [MDN の @layer](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer)
