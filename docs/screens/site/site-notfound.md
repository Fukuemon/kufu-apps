---
id: site-notfound
title: ページが見つかりません
kind: screen
url: /404
roles: [取引先, 見込み顧客]
viewports: [desktop, mobile]
---

# site-notfound ページが見つかりません

## 概要

存在しない URL へアクセスした訪問者に対し、ページが見つからないことと主な移動先を示す画面である。誰でも開ける。

### 使う場面

- 削除されたページ、変更された URL、入力誤りのある URL を開いた訪問者が、トップページや取扱製品、お問い合わせへ移動するために使う。

### 決めたこと

- 1 列左揃えのシンプルな構成にし、本文の主のボタンはトップページへ戻る 1 つだけにする。
- 連絡先の詳細は共通フッターと `/contact` への導線に委ね、本文には載せない。
- HTTP ステータス 404 で返すため、`<meta name="robots" content="noindex" />` は出さない。
- 操作リンクの押せる高さは 44px 以上にし、共通の `focus-ring` でフォーカスを示す。

### 幅による配置

- 幅 640px 以上では、トップページへ戻るボタンと副リンク 2 つを横並びに配置する。
- 幅 640px 未満では、トップページへ戻るボタンと副リンク 2 つを縦に並べる。
- 見出しの大きさは、640px 未満で 24px、640px 以上で 36px、768px 以上で 45px にする。

## 状態

- initial: 初期表示（存在しない URL を開いたとき）

## 画面

<!-- screens:snapshots:start（生成。直すときは PNG を撮り直し、generate-screen-snapshots.mts を流す） -->

=== "初期表示"

    === "desktop"

        ![初期表示（desktop）](../_snapshots/site-notfound/initial.desktop.marked.png)

    === "mobile"

        ![初期表示（mobile）](../_snapshots/site-notfound/initial.mobile.marked.png)

<!-- screens:snapshots:end -->

## 画面表示時

- 開いた直後に、404 の案内と移動先のリンクを表示する。読み込みを待つ表示はない。
- URL の search params は読まない。

## 構成要素

<!-- screens:elements:start（生成。直すときはコードの構成要素の定義を直し、generate-screen-elements.mts を流す） -->
共通レイアウト（ヘッダー、全体のナビゲーション、フッター）は [site-layout 共通レイアウト](site-layout.md) に書き、この表から省く。

| 番号 | 構成要素 | 種別 | 要素 ID（data-testid） |
| --- | --- | --- | --- |
| 1 | ページが見つからないことの案内 | 表示 | `site-notfound-content` |
| 1-1 | ページのタイトル | 表示 |  |
| 1-2 | トップページへ戻るリンク | 操作 | `site-notfound-home` |
| 1-3 | 取扱製品を見るリンク | 操作 | `site-notfound-products` |
| 1-4 | お問い合わせへのリンク | 操作 | `site-notfound-contact` |
<!-- screens:elements:end -->

## 構成要素の詳細

### ページが見つからないことの案内

#### 概要

ステータスコードの 404、見出し、案内文、主な移動先へのリンクをまとめた領域。

#### 値のソース

「404」、見出し、URL の確認と案内先を説明する文を示す。内容は `notFoundPageContent` にある。

### ページのタイトル

#### 値のソース

「お探しのページは見つかりませんでした。」を示す。内容は `notFoundPageContent.title` にある。

### トップページへ戻るリンク

#### 概要

トップページへ戻る主の導線。

#### 値のソース

「トップページへ戻る」と右向きの矢印を示す。内容は `notFoundPageContent.primaryLink` にある。

#### 操作

- 押したとき、トップのページを開く。
  - 遷移: `site-home`

### 取扱製品を見るリンク

#### 概要

取扱製品のページへ移る副の導線。

#### 値のソース

「取扱製品を見る」を示す。内容は `notFoundPageContent.secondaryLinks` にある。

#### 操作

- 押したとき、取扱製品のページを開く。
  - 遷移: `product-list`

### お問い合わせへのリンク

#### 概要

お問い合わせのページへ移る副の導線。

#### 値のソース

「お問い合わせ」を示す。内容は `notFoundPageContent.secondaryLinks` にある。

#### 操作

- 押したとき、お問い合わせのページを開く。
  - 遷移: `contact-info`
