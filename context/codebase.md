---
type: context
title: コードベースの構造
description: app と package の境界、app の中の層と依存の向き、island の規約、状態の置き場、共有へ移す条件、Edge API の共通の契約。コードから読み取れる構造は書かない
status: stable
governs:
  - apps/
  - packages/
  - .dependency-cruiser.cjs
verified_commit: 024faa45b95265c6ffe7a383092ea28f915ad08b
---

# コードベースの構造

全体の構成とモジュールの責務は [docs/design/DesignDoc.md](../docs/design/DesignDoc.md) にある。

## Module Boundaries

コードは、技術の層より先に、feature とドメインの関心で分ける。  
UI コンポーネント、データの組み立て、表示、状態、story のような技術の責務は、feature の中のファイル名と役割で表す。  
例外は `packages/ui` で、共有の primitive と共有のパターンを置く。

app や feature の中で閉じる UI と utility は、その中に置く。  
複数の app か feature で再利用することがはっきりした時点で、`packages/*` が公開するエントリポイントへ移す。  
移す条件は [Placement Rules](#placement-rules) にある。

Cloudflare の基盤を管理する Terraform のコードは、リポジトリ直下の `infra/`（`infra/bootstrap/` と `infra/cloudflare/`）に置く。  
`infra/` は `apps/` や `packages/` から import せず、アプリのコードとも混ぜない。  
ADR: [infra code を Kufu Monorepo に置き、Workers static assets で配信し、基盤を Terraform、deploy と runtime の設定を Wrangler で管理する](../docs/adr/infra-monorepo-workers-terraform-wrangler.md)

デザインシステムの資産は、資産の種類ごとに置き場と移す条件を決める。  
ADR: [デザイントークンの持ち方](../docs/adr/design-tokens-json-source.md)

| 資産の種類                     | 置き場                              | 移す条件                                   |
| ------------------------------ | ----------------------------------- | ------------------------------------------ |
| デザイントークン               | 常に `packages/ui`（`src/tokens/`） | 移さない。app の配下で定義しない           |
| フォントと共有のスタイルシート | 常に `packages/ui`                  | 移さない。app の配下で定義しない           |
| UI コンポーネント              | app の中                            | 複数の app か feature で再利用が明確になる |
| utility                        | app の中                            | 必要性が明確な場合だけ package にする      |

実装のコードと Storybook を、デザインの基準にする。  
中間のデザインファイルを基準にしない。  
ADR: [デザインの基準を実装にする](../docs/adr/design-source-of-truth-implementation.md)

### app の中の層

Astro の app は、`features/`、`infrastructure/`、`domain/`、`shared/` の 4 つの層と、層の外の `pages/`、`layouts/`、`content.config.ts` に分ける。  
層ごとに置くものと import してよい向きは [層と置き場](conventions/code-layers.md) にある。  
機能は画面ごとに `features/<画面 ID>/` に置き、`site-home` の下だけを section ごとの `features/site-home/<section>/` に分ける。  
どの画面の一部かを、ディレクトリから読めるようにするためである。  
ADR: [corporate-site を fvsa の層で構成する](../docs/adr/corporate-site-fvsa-layers.md)

ロジックと UI は、`content.ts`、section assembly、presentation の 3 つで分ける。  
末端のコンポーネントごとに Container を被せない。

- `content.ts` は、画面の文言と静的なデータを持つ。`site-home` では section のディレクトリごとに置く。業務の事実は `src/domain/`、Content Collection のデータと読み取りの関数は `src/infrastructure/` に置く。
  - CMS や API へ差し替えるときの境界になる。
- section assembly は `<Feature>Section.astro` で、section の単位で 1 つ作る。
  - `content.ts`、domain、infrastructure から取得して presentation の props へ整形する。section の中の layout も組む。
- presentation は `<Component>.astro` で、props だけで描画を完結させる。
  - Storybook の story の主な対象になる。
- `shared/ui/` は、業務の知識を持たず、複数の機能か `site-home` の複数の section が使う site のコンポーネントを持つ。`layouts/` は、全ページの layout、ヘッダー、フッター、問い合わせの帯を持つ。
- `src/pages/*.astro` は、URL と param の取得、ページの layout の組み立て、画面のコンポーネントの呼び出し、head と metadata を担う。
  - Astro の file-based routing を使う。Next.js App Router の route segment colocation は前提にしない。

`packages/ui` に置いてよいのは、Base だけで意味が通る共有の primitive と共有のパターンである。  
例は `Button`、`LinkButton`、`Tag`、`Divider`、`FormField`、`TextInput`、`Select`、`Textarea`、`DefinitionRow`。  
次のものは `packages/ui` に置かない。

- corporate-site のページの section
- section の見出しのように、ページの文脈や業務の文言を持つコンポーネント
- feature 固有の業務の文言を持つコンポーネント
- app のデータの形に依存するコンポーネント
- ページの単位のサンプル

## Dependency Rules

package の間の依存の向きは次のとおり。

- `apps/*` は、`packages/*` が公開するエントリポイントだけに依存する。
- `apps/*` の間で直接依存しない。
- app は、`packages/*` の `package.json` の `exports` に名前で書いたエントリだけを import する。`exports` にワイルドカードのエントリを足さない。
- 循環する依存、宣言していない依存、devDependency の実行時のコードへの流入を禁じる。
  - チェックはルートの `.dependency-cruiser.cjs` が行う。

app の中の依存の向きは、[層と置き場](conventions/code-layers.md) の表のとおりにする。  
ADR: [corporate-site を fvsa の層で構成する](../docs/adr/corporate-site-fvsa-layers.md)

- `pages` は、画面のコンポーネントを再輸出する機能の `index.ts` と、ページが渡す文言の `content.ts` だけを import する。
- 機能の間と、`site-home` の section の間で import しない。
  - 共有が要るコンポーネントは、app の中なら `shared/ui/` へ、複数の app なら `packages/ui` へ移す。

app の中の依存の向きは、fvsa の lint の規則がチェックする。規則に渡す値、実行する場所、lint で止まらずレビューで確認する項目は、[層と置き場](conventions/code-layers.md#lint-rule-options) にある。

- dependency-cruiser は、`.ts` と `.js` の層の package の境界、循環、宣言していない依存を受け持つ。
- lint の規則は、ルートの `pnpm check`、lefthook の pre-commit、CI の 3 か所で実行する。
  - pre-commit は `--no-verify` で飛ばせるので、必ず通すチェックは CI である。

層ごとに、してはいけないことは次のとおり。

- `content.ts` は、JSX と markup を持たない。トークンとスタイルを直接持たない。
- section assembly を、Storybook の主な対象にしない。
- props を渡すだけの薄いラッパーを、末端のコンポーネントごとに作らない。
- presentation は、次のことをしない。
  - URL、query、path param を読む。
  - API、Workers、外部のサービスを直接呼ぶ。
  - secret と実行時の環境変数に依存する。
  - route 固有の副作用を持つ。
  - 内容と fixture をコンポーネントの中に直接書く。story の fixture は除く。

class の組み立てには、`packages/ui` のコンポーネントは `clsx` を、Astro のコンポーネントは `class:list` を使う。  
class を組み立てるほかのライブラリを足さない。`@kufu/ui` のコンポーネントは `className` を受け取らないので、呼び出す側から class で見た目を上書きしない。  
ADR: [packages/ui のコンポーネントをネイティブの要素と clsx で書く](../docs/adr/ui-components-native-elements.md)

### React island の境界

Astro は React のコンポーネントもビルド時に静的な HTML へ描画し、`client:*` を付けない限りクライアントの JavaScript を配らない。  
JavaScript を配るのは island にしたときだけである。  
ADR: [corporate-site の island の方針](../docs/adr/corporate-site-island-policy.md)

- `apps/corporate-site` は静的な配信を基本にする。
- 表示だけの UI（`Button`、`LinkButton`、`Tag`、`DefinitionRow`、`Divider` など）は、`@kufu/ui` のコンポーネントを `.astro` の中で `client:*` なしで使う。
  - `.astro` で作り直さず、コンポーネントの定義を `@kufu/ui` の 1 か所に保つ。
- `@astrojs/react` は入れてよい。island がなければランタイムは配られない。
- `client:*` の island は、操作が要るものに限る。
  - 対象は、問い合わせフォームと、ネイティブの要素で足りない操作の UI のためにライブラリを入れたコンポーネントである。
  - モバイルのナビの開閉のように素の script で足りるものは、`.astro` と最小の script で作り、island にしない。
- island のデフォルトのディレクティブは `client:visible` か `client:idle` にする。
  - `client:load` は、above-the-fold で即時の操作が要るときだけ使う。
- ライブラリを入れた操作のコンポーネントを、`client:*` なしで静的に描画しない。見た目だけ出て動かない。
- Astro で解決できるものを React の island にしない。
- `client:*` の総数は、[PRD](../docs/PRD.md#success-metrics) の悪化させない指標「不要なクライアントの JavaScript の数」で監視する。

## State Ownership

- React の app では、URL を状態の一部として扱い、TanStack Router の route の状態に置く。
  - URL で表せる状態を、client の状態（Zustand など）でグローバルに持たない。
  - server の状態、client の状態、URL の状態を分けて扱う。標準の候補は [CMS の Design Doc](../docs/design/features/cms/DesignDoc.md) にある。
- corporate-site の表示する内容は、`content.ts`、`domain/`、`infrastructure/` が持つ。
- 環境変数は、build-time に閉じるものと実行時に参照するものを分けて扱う。
- シークレットを client の bundle に含めない。置き場は [operations.md](operations.md#secrets) にある。
- 問い合わせフォームの内容は、アプリ側（Workers）で永続化しない。DB、ストレージ、ログに残さず、メールで通知するだけにする。
  - フォームの近くに利用目的を示す。
  - 永続化しないのはアプリ側に限る。通知の流れ（Resend からのメールの送信、受信箱、Resend 側の一時的な保持）には、通知という目的の範囲でデータが残る。
  - ADR: [corporate-site の問い合わせの送信は Cloudflare Workers の Worker script で中継する](../docs/adr/corporate-site-contact-form-on-worker.md)

## Placement Rules

### デザインシステムの文書とトークン

- デザインシステムの文書は `packages/ui/DESIGN.md` と、`packages/ui/design/` の `tokens.md`、`components.md`、`catalog.md` に置く。
- トークンは `packages/ui/src/tokens/` に置く。
  - プリミティブトークンは `primitive.json` に置く。接頭辞は `--kufu-primitive-` である。
  - セマンティックトークンは `semantic.json` に置く。色の接頭辞は `--kufu-color-`、余白は `--kufu-space-`、書体は `--kufu-font-family-`、角丸は `--kufu-radius-` である。
  - 文字のスタイルの大きさと行高も、`semantic.json` に置き、`--kufu-text-<名前>-font-size` と `--kufu-text-<名前>-line-height` にする。プリミティブトークンを参照し、`theme.css` のテーマ変数と、`packages/ui` の外の CSS（`.module.css` など）から読む。外の CSS はプリミティブトークンを読めないためである。
  - 2 つの JSON から `tokens.css` を生成してコミットする。手で直さない。
  - 暗い面（`.surface-inverse`）のセマンティックトークンは、手で書く `surface-inverse.css` に置く。
  - Tailwind CSS が残る間のテーマ変数は `theme.css` に置く。
- 層の分け方は ADR: [デザイントークンの持ち方](../docs/adr/design-tokens-json-source.md)にある。

### 新しいコンポーネント

- 画面とコンポーネントのコードを書く前に、`packages/ui/DESIGN.md` と `packages/ui/design/` の 3 つの文書を全て読む。
- 新しいコンポーネントは、まず使う機能のディレクトリに置く。`site-home` では section のディレクトリに置く。
- 複数の機能か、`site-home` の複数の section が使うものは、`shared/ui/` へ移す。
- 複数の app で使うものは、`packages/ui` へ移す。
  - `packages/ui` へ移したコンポーネントは Storybook の story を持つ。必須の story は [testing.md](testing.md#required-tests) にある。
- `shared/ui/` と `layouts/` には、1 コンポーネントにつき 1 ディレクトリを作らず、ファイルを平らに並べる。`index.ts` を置かない。
- 機能と section のディレクトリの中も平らに並べ、`internal/` のようなサブディレクトリを作らない。
- 各 app で UI を独自に作らない。
- 共有していない utility の関数を散在させない。

### 今のコンポーネントで表せないとき

別のデザインシステムを並べず、`packages/ui` だけを元にして、次の順に試す。規則は [デザインシステムの文書](../packages/ui/DESIGN.md) にある。  
ADR: [packages/ui のコンポーネントをネイティブの要素と clsx で書く](../docs/adr/ui-components-native-elements.md)

1. 置く位置と余白は、呼び出す側が、コンポーネントを包む要素で決める。コンポーネントは書き換えない。
2. 今の props で表せない見た目が要るときは、コンポーネントに変種（`variant`、`size`、`tone` など）を足す。呼び出す側の class と、app の CSS のセレクタで上書きしない。
3. 要るトークンが無いときは、画面のコードに値を書かず、セマンティックトークンに足す。使っていない名前は足さない。移行のために先に足すものは除く。
4. 新しいコンポーネントは、React とネイティブの HTML の要素で `packages/ui` に足す。ネイティブの要素で足りない操作の UI が要るときは、そのコンポーネントだけライブラリを比べて決め、入れたコンポーネントは island にする。

### 内容の置き方

内容の置き方は、内容の性質で選ぶ。  
全面を Content Collections にも、全面を素の TypeScript にもしない。

- このページだけの固定の文言は、使う画面の `content.ts` に置く。
  - 1 つだけのもの、数が固定のもの、layout と強く結びつくものが当たる。例は Hero のコピー、Business の feature。
- 同じ形のエントリが並び、増減し、個別のページや絞り込みや CMS への移行の候補になるものは、Astro Content Collections に置く。
  - 例は ProductCategory、CategoryMakers。
- Content Collection は、要る feature を実装するときに `src/content.config.ts` に loader を定義する。空の collection を先に作らない。
  - CMS へ移すときは loader を差し替える。

実装の中に値を直接書くかは、次の 3 つで決める。

1. 文言とリスト: `content.ts` に置く。業務の事実は `src/domain/` に置く。コンポーネントの中に直接書かない。story の fixture は除く。
2. 繰り返し使う値（数値、URL、閾値）: 定数にする。内容に由来するなら `content.ts` か `src/domain/` に、表示のロジックに由来するなら section の中の定数に置く。
3. スタイルの値: セマンティックトークンだけを参照する。規則は [conventions.md](conventions.md#スタイリングの共有と書き方) にある。

`aria-label`、`alt`、sr-only のような機能の文言と、1 か所だけで使う一時的な値は、直接書いてよい。  
同じ値が 2 か所以上に現れたら定数にする。

### corporate-site の中の置き場

文言、連絡先、ナビの項目、番号の置き場は、次のとおりにする。後のタスクが 1 か所を直せば済むようにするためである。

| 対象           | 置き場                      | 規則                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 文言           | 使う画面の `content.ts`     | ページと section の見出し、リード、ボタンの文言、キャプションを、コンポーネントに直接書かない。改行が描画に出る文言は、`\n` を含む文字列で持つ                                                                                                                                                                                                                                                                    |
| 連絡先         | `src/domain/contact.ts`     | 電話、FAX、メールの値を、このファイルの 1 か所だけに書く。受付時間は時間だけをここに置く。見出し「受付時間 / 」は、表示する側の文言のファイル（`layouts/contact-band-content.ts`、`features/contact-info/content.ts`）に置く。`tel:` と `mailto:` のリンクは `contactInfo` から組み立てる。会社概要の「TEL … ／ FAX …」の行は、`features/site-home/company/content.ts` で組み立てる。ほかのファイルに値を書かない |
| ナビの項目     | `src/layouts/navigation.ts` | ヘッダーとフッターが読む。項目の追加、並べ替え、リンク先の変更は、このファイルだけを直す。ヘッダーの項目は `data-testid` を持つ                                                                                                                                                                                                                                                                                   |
| section の番号 | 番号を並べる側              | section を並べる `features/site-home/SiteHome.astro` が props で渡す。section と `content.ts` は、番号を持たない                                                                                                                                                                                                                                                                                                  |
| 問い合わせの帯 | `layouts/ContactBand.astro` | 複数の route に出るので、`layouts/` に 1 つだけ置き、ページが呼ぶ。section の中に帯を作らない。見出しとリードはページが渡し、電話は `domain/contact.ts` から、ボタンの文言と受付時間は `layouts/contact-band-content.ts` から読む                                                                                                                                                                                 |
| reveal の対象  | 要素の `data-reveal` 属性   | 現れる動きの対象は、この属性 1 つで指す。クラスの名前を `BaseLayout.astro` の script と `components.css` に並べない                                                                                                                                                                                                                                                                                               |
| 写真           | `content.ts` の `id`        | section が、配列の順でなく、`features` の `id` をキーにして画像を引く                                                                                                                                                                                                                                                                                                                                             |

- 番号の並びは `SiteHome.astro` が持つ。section を並べ替えるときも、足すときも、番号を直すのは `SiteHome.astro` だけにする。
- 項目の中の連番（`features[].number`、フローの `step`）は、その項目の内容の一部なので、`content.ts` に置く。
- 問い合わせのフォームの項目の文言は、フォームを実装する issue の範囲なので、今は section に直接書いている。

### スタイルのファイル

- 次のコンポーネントでは、スタイルを同じディレクトリの `.module.css` に置く。
  - `packages/ui` のコンポーネントとトークンのページ
  - corporate-site の `shared/ui/`、`layouts/`、`features/contact-info/`
  - corporate-site の `features/site-home/` の `hero/`、`business/`、`company/`、`consultation/`
- トークンを Tailwind の utility へ写す `@theme` は、`@kufu/ui/theme.css` だけに置く。app の entry がこれを import する。
- デザインシステムの規則として app をまたいで働かせるスタイルは、`packages/ui/src/styles/` に置き、`@kufu/ui/theme.css` が読み込む。app に固有の要素の base のスタイルは、app の `base.css` に置く。
  - 要素の初期化は `reset.css` に置き、`@layer base` に入れる。
  - 見出しの折り返し、フォーカスの表示、動きを減らす設定の止め方は `shared.css` に置く。
  - 動きを減らす設定の止め方は、ADR で定めた移行の間の決まりに従って、今の置き場を変えず、`@layer` に入れない。
- corporate-site は、app の Tailwind v4 の entry `src/styles/globals.css` を持つ。
  - entry は `tailwindcss` の `theme.css` と `utilities.css` だけを読み、preflight を読まない。`packages/ui` の Storybook の `preview.css` も同じにする。
  - ADR: [デザイントークンの持ち方](../docs/adr/design-tokens-json-source.md)
- Tailwind の走査は Vite plugin の module graph に任せ、app のソースへの `@source` を app に置かない。
  - `packages/ui` のソースの走査は、`@kufu/ui/theme.css`（実体は `packages/ui/src/tokens/theme.css`）が `@source "../base"` で指す。app の entry に書かない。
- app の `src/styles/` は役割で分け、`globals.css` は `@import` だけの entry にする。
  - `base.css` は、`:root` のカスタムプロパティと、要素セレクタへの base のスタイルを持つ。
  - `components.css` は画面に入ったときに現れる動きを指定する `data-reveal` のスタイルを持つ。コンポーネントの見た目はコンポーネントと同じディレクトリの `.module.css` に書く。
  - `animations.css` は、`@keyframes` を持つ。
  - `utilities.css` は、`@utility` の拡張が要るときに足す。使う前に空のファイルを作らない。
- 分けるときはファイルを動かすだけにし、`@layer` で包まない。素のセレクタの CSS を `@layer components` に入れると、Tailwind の utility との優先順位が変わり、表示が崩れる。
- motion の duration と easing のトークンは `packages/ui/src/tokens/semantic.json` に置く。
- site 固有の演出の keyframes は app の `src/styles/animations.css` に置く。複数の app での再利用が明確になったら `@kufu/ui` へ移す。

### Edge API

Cloudflare Workers で app の API を足すときは、次に従う。  
endpoint ごとの request、response、error code は feature の Design Doc が持つ。  
問い合わせフォームの契約とセキュリティの規則は [問い合わせフォームの Design Doc](../docs/design/features/contact-form/DesignDoc.md) にある。

- API は同一オリジンの `/api/*` に置く。ブラウザから第三者の API を直接呼ぶ構成を標準にしない。Workers を中継点にする。
- secret、token、API key、宛先などの秘匿する値は Workers 側で参照し、client の bundle と repo に含めない。
- client の validation は UX のために行う。Workers 側で必ず検証し直し、client の結果を信頼しない。
- JSON の API の成功の response は `{ "ok": true }` にする。
- 失敗の response は `{ "ok": false, "code": string, "message"?: string, "errors"?: object }` にする。
  - client は `message` の文言で分岐せず、`code` と HTTP status で分岐する。
  - `errors` は、項目ごとの validation のエラーだけに使う。
- bot 対策、rate limit、Origin の検証などのセキュリティの判断は Workers 側にまとめ、feature の Design Doc と [operations.md](operations.md) に書く。
