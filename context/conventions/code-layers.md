---
type: context
title: 層と置き場
description: corporate-site の層の置き場、組み立ての場所、層の責務と import してよい向き、lint の規則に渡す値
status: draft
governs:
  - apps/corporate-site/src/
  - scripts/lint/fvsa-plugin.mjs
  - scripts/lint/fvsa-rule.mjs
---

# 層と置き場

`apps/corporate-site/src/` は、agent-harness のパッケージ fvsa の層で構成する。  
`packages/ui` は対象にしない。  
ADR: [corporate-site を fvsa の層で構成する](../../docs/adr/corporate-site-fvsa-layers.md)

## Roots

層を置くディレクトリは `apps/corporate-site/src` だけである。

## Layers

| 層             | ディレクトリ          | 置くもの                                                                            | import してよい層                                        |
| -------------- | --------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------- |
| features       | `features/<画面 ID>/` | 画面ごとのコンポーネント、story、画面の文言の `content.ts`                          | infrastructure、domain、shared。別の機能は import しない |
| infrastructure | `infrastructure/`     | 取扱製品の Content Collection のデータと、それを読む関数                            | domain、shared                                           |
| domain         | `domain/`             | 会社の情報、連絡先と受付時間、製品の分類のような業務の事実。使う機能が 1 つでも置く | `shared/lib/`                                            |
| shared         | `shared/`             | 業務の知識を持たず、複数の機能か、`site-home` の複数の section が使うコンポーネント | shared                                                   |

機能の名前は、[画面の一覧](../../docs/screens/index.md)の画面 ID にそろえる。

- `site-home` の下は、section ごとのディレクトリに分ける。
  - 画面の文言の `content.ts` は、section のディレクトリごとに置く。
  - 下のディレクトリから、親と兄弟のディレクトリを import しない。
- `product-list` と `contact-info` は、下に分けない。

`SectionHeading` は、`site-home` だけが使うが shared に置く。  
`site-home` の下のディレクトリは、親のディレクトリを import できないためである。

## Composition Root

組み立ての場所は、層の外に置く。層を import してよく、層からは import しない。

- `pages/`: 画面のコンポーネントを再輸出する機能の `index.ts` と、ページが渡す文言の `content.ts` を import する。
- `layouts/`: 全ページに共通の layout、ヘッダー、フッター、ナビの項目と、複数のページの末尾に置く問い合わせの帯を置く。
- `content.config.ts`: Content Collection を定義する。

## Role Files

ファイルの名前で役割を示す取り決めは、採用しない。  
lint の規則は、ページが機能の内部のコンポーネントを import するのを止めるために、`*.astro` を `view` という役割として扱う。

## Lint Rule Options

規則は `scripts/lint/fvsa-rule.mjs` にある。agent-harness から写したファイルなので、書式とコメントは配布元のままにする。  
`scripts/lint/fvsa-plugin.mjs` が、規則を oxlint の JS プラグインとして登録する。  
渡す値と当てるファイルは、`vite.config.ts` の `lint.overrides` にある。

- `roots`: `apps/corporate-site/src`
- `compositionRoot`: `pages`、`layouts`、`content.config.ts`
- `roles`（`fvsa/role-files`）: 名前が `view`、形が `*.astro` の 1 つ。`compositionForbidRoles` は `view`

規則は、ルートの `pnpm check` と、CI の lint の job で動く。  
規則は lint を実行した場所からのパスで置き場を決めるので、リポジトリのルートから実行する。  
ほかの場所から実行すると、違反があっても指摘が出ないことがある。

次のことは lint で止まらないので、レビューで確認する。

- `index.ts` が、画面のコンポーネントだけを再輸出すること
- `site-home` の下のディレクトリに `index.ts` を置かないこと
- ページが、`site-home` の下のディレクトリの `content.ts` を import しないこと
