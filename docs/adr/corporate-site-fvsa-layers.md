# corporate-site を fvsa の層で構成し、section を機能の単位にして、層の向きと機能の境界を oxlint の規則で止める

## 決定

- `apps/corporate-site/src/` を、agent-harness のパッケージ fvsa の 4 つの層（features、infrastructure、domain、shared）と、層の外の組み立ての場所で構成する。
- features は、ページの section ごとに 1 つのディレクトリにする。問い合わせの帯も 1 つの機能にする。
  - その section だけが使う文言は、同じディレクトリの `content.ts` に置く。
  - ページは、Section のコンポーネントを再輸出する `index.ts` と、ページが渡す文言の `content.ts` だけを import する。
- infrastructure には、取扱製品の Content Collection のデータと、それを読む関数を置く。
- domain には、会社の情報、連絡先、製品の分類のような業務の事実を、使う機能が 1 つでも置く。
- shared には、業務の知識を持たず、複数の機能が使うコンポーネントを置く。
- 組み立ての場所は、`pages/`、`layouts/`、`content.config.ts` にする。
  - `layouts/` には、全ページに共通の layout、ヘッダー、フッターと、ナビの項目を置く。
- 層の向き、機能の間の import、層の外への配置、ページから機能の内部のコンポーネントへの import は、fvsa の lint の規則を oxlint で実行して止める。境界を調べる独自のスクリプトは持たない。
- `packages/ui` は対象に含めない。
- story の題は `Sections/<Section>/<Component>` と `Common/<Component>` を使い、層の名前を入れない。

## 理由（Why）

- 静的なサイトのページは section を並べたものであり、section の間で共有する状態がない。section を機能の単位にすると、ページの構成を変えてもディレクトリを動かさずに済む。
- 共通の置き場のコンポーネントのうち、ヘッダー、フッター、問い合わせの帯は、会社名か連絡先を読む。この 3 つを組み立ての場所と機能に置くと、shared から domain への import がなくなる。
- 文言と業務の事実を分けると、文言を変えるときは 1 つの機能だけを、連絡先を変えるときは domain だけを直せば済む。
- 製品のデータを読む処理を infrastructure に集めると、CMS へ移すときに直す場所が 1 つになる。
- oxlint は、`.astro` の frontmatter と `<script>` の中の import に fvsa の規則を当てられる。
- `packages/ui` は、機能を持たない共有のコンポーネントのライブラリである。
- story の題を変えると、VRT の baseline のファイル名も変わる。今の story の VRT は、名前の変わった画像を比べずに成功と判定する。

## 捨てた案とトレードオフ

- **section と common と content に分ける構成を続ける案:** common から content への import を、どのチェックも止めないため採らない。
- **画面ごとに機能を切る案:** 取扱製品の索引のように、扱うドメインと載せるページが一致しない section があり、ページの構成を変えるたびにディレクトリを動かすことになるため採らない。
- **機能の下にディレクトリを切る案:** section は数ファイルで収まり、入り口の `index.ts` の深さが section によって変わるため採らない。
- **機能の間の import を `index.ts` 経由で許す案:** 依存が網の目になり、どの section が起点かが分からなくなるため採らない。
- **content を丸ごと domain に置く案:** 移す手間は少ないが、1 つの section だけが使う見出しとボタンの文言まで domain に入るため採らない。
- **ヘッダー、フッター、問い合わせの帯の値をページから props で渡す案:** 全ページが同じ値を渡すことになるため採らない。
- **shared から domain への import を許す案:** 業務の知識を持たないという shared の条件を、lint で確認できなくなるため採らない。
- **独自の境界のスクリプトを残す案:** 同じ境界の規則を 2 か所で直すことになるため採らない。
- **ESLint と eslint-plugin-astro で境界を調べる案:** oxlint で足り、lint のツールが 2 つになるため採らない。
- **CSS Modules への移行の後に層を分ける案:** 移行で作るスタイルのファイルも動かすことになり、同じコンポーネントを 2 回大きく変えるため採らない。
- **受け入れた制約:** section とページの対応はディレクトリから読めないので、corporate-site の Design Doc の表で保つ。
- **受け入れた制約:** `index.ts` が Section のコンポーネントだけを再輸出することは、lint で止めず、レビューで確認する。
- **受け入れた制約:** 規則は lint を実行した場所からのパスで置き場を決めるので、リポジトリのルートから実行する。ほかの場所から実行すると、違反があっても指摘が出ない。

## 見直す条件

- 1 つの画面の中で、複数の section が状態を共有するようになったとき。
- oxlint が、`.astro` のファイルか JS プラグインを読めなくなったとき。

## 関連

- [corporate-site の section の構成](../../apps/corporate-site/DesignDoc.md#section-の構成)
- [corporate-site の IA を 5 ページ構成から 3 route の統合構成へ変更する](corporate-site-three-route-ia.md)
- [テストの書き方の規則を、ESLint を入れずに oxlint の JS プラグインで流す](oxlint-js-plugin-for-e2e-authoring-rule.md)
- [VRT を story と route の 2 系統で導入する](visual-regression-testing-policy.md)
