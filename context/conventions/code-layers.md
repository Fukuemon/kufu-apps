---
type: context
title: 層とディレクトリ
description: corporate-site の層の置き場、組み立ての場所、層の責務と import してよい向き、lint の規則に渡す値
status: draft
governs:
  - apps/corporate-site/src/
  - scripts/lint/fvsa-plugin.mjs
  - scripts/lint/fvsa-rule.mjs
  - vite.config.ts
verified_commit: unverified
---

# 層とディレクトリ

`apps/corporate-site/src/` は agent-harness のパッケージ fvsa の層で構成する。  
`packages/ui` は対象にしない。  
ADR: [corporate-site を fvsa の層で構成する](../../docs/adr/corporate-site-fvsa-layers.md)

## Roots

層を置くディレクトリには `apps/corporate-site/src` だけを使う。

## Layers

| 層             | ディレクトリ          | 置くもの                                                                                 | import してよい層                                        |
| -------------- | --------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| features       | `features/<画面 ID>/` | 画面ごとのコンポーネント、story、画面の文言用の `content.ts`                             | infrastructure、domain、shared。別の機能は import しない |
| infrastructure | `infrastructure/`     | 取扱製品の Content Collection のデータと、それを読み込む関数                             | domain、shared                                           |
| domain         | `domain/`             | 会社の情報、連絡先と受付時間、製品の分類のような業務の事実。使う機能が 1 つでも置く      | `shared/lib/`                                            |
| shared         | `shared/`             | 業務の知識を持たず、複数の機能、または `site-home` の複数の section が使うコンポーネント | shared                                                   |

機能の名前は [画面の一覧](../../docs/screens/index.md)の画面 ID にそろえる。

- `site-home` の配下は section ごとのディレクトリに分ける。
  - 画面の文言用の `content.ts` は section のディレクトリごとに置く。
  - 配下のディレクトリから親と兄弟のディレクトリを import しない。
- `product-list` と `contact-info` は配下を分けない。

`SectionHeading` は `site-home` だけが使うが、shared に置く。  
`site-home` の配下のディレクトリは、親のディレクトリを import できないため。

## Composition Root

Composition Root は層の外に置く。層を import してよく、層からは import しない。

- `pages/`: 画面のコンポーネントを re-export する機能の `index.ts` と、ページが渡す文言用の `content.ts` を import する。
- `layouts/`: 全ページに共通の layout、ヘッダー、フッター、ナビゲーションの項目と、複数のページの末尾に配置する問い合わせの帯を置く。帯の文言の `contact-band-content.ts` と、フッターの文言の `footer-content.ts` も置く。
- `content.config.ts`: Content Collection を定義する。

## Role Files

ファイル名で役割を示す取り決めは採用しない。  
lint の規則は、ページが機能内部のコンポーネントを import するのを防ぐため、`*.astro` を `view` という役割として扱う。

## Lint Rule Options

lint の規則は `scripts/lint/fvsa-rule.mjs` にある。agent-harness からコピーしたファイルなので、書式とコメントは配布元のままにする。  
`scripts/lint/fvsa-plugin.mjs` が lint の規則を oxlint の JS プラグインとして登録する。  
規則に渡す値と適用対象のファイルは、`vite.config.ts` の `lint.overrides` にある。

- `roots`: `apps/corporate-site/src`
- `compositionRoot`: `pages`、`layouts`、`content.config.ts`
- `roles`（`fvsa/role-files`）: 名前が `view`、パターンが `*.astro` の 1 つ。`compositionForbidRoles` は `view`

対象の拡張子は、`ts`、`tsx`、`astro`、`js`、`jsx`、`mjs`、`mts` である。  
`tsconfig.json` の `paths` などで import の別名を足すときは、規則の `aliases` にも渡す。  
渡さないと、別名の import は層の判定から外れる。

lint の規則は、ルートの `pnpm check` と CI の lint job で動作する。  
lint の規則は実行場所からのパスで層の置き場を判定するため、lint はリポジトリのルートから実行する。  
ほかの場所から lint を実行すると、違反があっても指摘が出ないことがある。

lint では検出できないため、レビューで確認する項目は次のとおり。

- `index.ts` が画面のコンポーネントだけを re-export すること
- `site-home` の配下のディレクトリに `index.ts` を置かないこと
- ページが `site-home` の配下のディレクトリの `content.ts` を import しないこと
- ページが、機能の `index.ts` と `content.ts` のほかの `.ts` を import しないこと
- `layouts/` が `pages/` を import しないこと
- `layouts/` が、機能の `index.ts` と、機能の中の `.ts` を import しないこと
  - 例外は、story が画面の `content.ts` を import すること。今の `ContactBand.stories.ts` が当てはまる。
- `pages/` と `layouts/` が、機能の中の `.astro` を `import type` で読み込まないこと
- `site-home` の下のテストが、親と兄弟のディレクトリを import しないこと
