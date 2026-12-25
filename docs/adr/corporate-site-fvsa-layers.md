# corporate-site を fvsa の層で構成し、機能を画面ごとの単位にして、層の向きと機能の境界を oxlint の規則で止める

## 決定

- `apps/corporate-site/src/` を、agent-harness のパッケージ fvsa の 4 つの層（features、infrastructure、domain、shared）と、層の外の組み立ての場所で構成する。
- features は、画面ごとに 1 つのディレクトリにする。名前は画面仕様書の画面 ID にそろえ、`site-home`、`product-list`、`contact-info` とする。
  - `site-home` の下は、section ごとに `hero`、`consultation`、`business`、`products-category`、`company` へ切る。`SiteHome.astro` が section を並べ、番号を渡す。
  - `product-list` と `contact-info` は、下に切らない。
  - 画面の文言は、その画面の `content.ts` に置く。`site-home` では、section のディレクトリごとに `content.ts` を置く。
  - ページは、画面のコンポーネントを再輸出する `index.ts` と、ページが渡す文言の `content.ts` だけを import する。
- infrastructure には、取扱製品の Content Collection のデータと、それを読む関数を置く。
- domain には、会社の情報、連絡先と受付時間、製品の分類のような業務の事実を、使う機能が 1 つでも置く。
- shared には、業務の知識を持たず、複数の機能か、`site-home` の複数の section が使うコンポーネントを置く。
- 組み立ての場所は、`pages/`、`layouts/`、`content.config.ts` にする。
  - `layouts/` には、全ページに共通の layout、ヘッダー、フッター、ナビの項目と、複数のページの末尾に置く問い合わせの帯を置く。帯の文言を持つ `contact-band-content.ts` と、フッターの文言を持つ `footer-content.ts` も置く。
- 層の向き、機能の間の import、層の外への配置、ページから機能の内部のコンポーネントへの import は、fvsa の lint の規則を oxlint で実行して止める。境界を調べる独自のスクリプトは持たない。
- `packages/ui` は対象に含めない。
- story の題は `Sections/<Section>/<Component>` と `Common/<Component>` を使い、層と画面の名前を入れない。`<Section>` は、`product-list` では `ProductsDetail`、`contact-info` では `Contact` にする。

## 理由（Why）

- section は、どれも 1 つのページだけが使う。画面ごとに切ると、どの画面の一部かをディレクトリから読める。
- 機能の切り方が fvsa の標準と同じなので、層の文書に機能の単位の例外を書かずに済む。
- 画面 ID と機能の名前がそろい、画面仕様書からコードの置き場が分かる。
- `site-home` の section は、それぞれが story と文言を持つ。下に切ると、section の間の import を fvsa の規則で止められる。
- ヘッダー、フッター、問い合わせの帯は、会社名か連絡先を読む。この 3 つを組み立ての場所に置くと、shared から domain への import がなくなる。
- 文言と業務の事実を分けると、文言を変えるときは 1 つの画面だけを、連絡先を変えるときは domain だけを直せば済む。
- 製品のデータを読む処理を infrastructure に集めると、CMS へ移すときに直す場所が 1 つになる。
- oxlint は、`.astro` の frontmatter と `<script>` の中の import に fvsa の規則を当てられる。
- `packages/ui` は、機能を持たない共有のコンポーネントのライブラリである。
- story の題を変えると、VRT の baseline のファイル名も変わる。今の story の VRT は、名前の変わった画像を比べずに成功と判定する。

## 捨てた案とトレードオフ

- **section と common と content に分ける構成を続ける案:** common から content への import を、どのチェックも止めないため採らない。
- **section ごとに機能を切る案:** どの画面の一部かをディレクトリから読めず、fvsa の標準と違う理由を層の文書に書くことになるため採らない。
- **`site-home` の下に切らず、平らに置く案:** 全ての section のファイルが 1 つのディレクトリに並び、section の間の import を止められないため採らない。
- **`site-home` の文言を親の `content.ts` にまとめる案:** 下のディレクトリから親への import を、fvsa の規則が止めるため採らない。
- **問い合わせの帯を 1 つの機能にする案:** 帯の story が 2 つの画面の文言を読み、機能の間の import になるため採らない。
- **機能の間の import を `index.ts` 経由で許す案:** 依存が網の目になり、どの機能が起点かが分からなくなるため採らない。
- **content を丸ごと domain に置く案:** 移す手間は少ないが、1 つの画面だけが使う見出しとボタンの文言まで domain に入るため採らない。
- **ヘッダー、フッター、問い合わせの帯の値をページから props で渡す案:** 全ページが同じ値を渡すことになるため採らない。
- **shared から domain への import を許す案:** 業務の知識を持たないという shared の条件を、lint で確認できなくなるため採らない。
- **独自の境界のスクリプトを残す案:** 同じ境界の規則を 2 か所で直すことになるため採らない。
- **ESLint と eslint-plugin-astro で境界を調べる案:** oxlint で足り、lint のツールが 2 つになるため採らない。
- **CSS Modules への移行の後に層を分ける案:** 移行で作るスタイルのファイルも動かすことになり、同じコンポーネントを 2 回大きく変えるため採らない。
- **受け入れた制約:** section を別の画面へ移すときは、ディレクトリも動かす。
- **受け入れた制約:** `site-home` の下のディレクトリは親を import できないので、`site-home` だけが使う `SectionHeading` も shared に置く。
- **受け入れた制約:** 次のことは lint で止まらないので、レビューで確認する。
  - `index.ts` が、画面のコンポーネントだけを再輸出すること。
  - `site-home` の下のディレクトリに `index.ts` を置かないこと。
  - ページが、`site-home` の下のディレクトリの `content.ts` を import しないこと。
  - ページが、機能の `index.ts` と `content.ts` のほかの `.ts` を import しないこと。
  - `layouts/` が `pages/` を import しないこと。
  - `layouts/` が、機能の `index.ts` と、機能の中の `.ts` を import しないこと。
    - 例外は、story が画面の `content.ts` を import すること。今の `ContactBand.stories.ts` が当てはまる。
  - `pages/` と `layouts/` が、機能の中の `.astro` を `import type` で読み込まないこと。
  - `site-home` の下のテストが、親と兄弟のディレクトリを import しないこと。
- **受け入れた制約:** 規則は lint を実行した場所からのパスで置き場を決めるので、リポジトリのルートから実行する。ほかの場所から実行すると、違反があっても指摘が出ない。

## 見直す条件

- 1 つの section を、2 つ以上の画面が使うようになったとき。
- oxlint が、`.astro` のファイルか JS プラグインを読めなくなったとき。

## 関連

- [corporate-site の section の構成](../../apps/corporate-site/DesignDoc.md#section-の構成)
- [画面の一覧と画面の ID の規則](../screens/index.md)
- [corporate-site の IA を 5 ページ構成から 3 route の統合構成へ変更する](corporate-site-three-route-ia.md)
- [画面とコンポーネントの見た目を CSS Modules で書き、Tailwind CSS を外す](styling-css-modules.md)
- [テストの書き方の規則を、ESLint を入れずに oxlint の JS プラグインで流す](oxlint-js-plugin-for-e2e-authoring-rule.md)
- [VRT を story と route の 2 系統で導入する](visual-regression-testing-policy.md)
