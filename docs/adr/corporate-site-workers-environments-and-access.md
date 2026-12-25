# corporate-site の開発環境を `develop` の Preview にし、公開まで本番と Preview を Cloudflare Access で保護する（案）

## 決定

- Worker 名は `kufu-corporate-site` とし、開発環境は同じ Worker の `develop` Preview（`wrangler preview --name develop`）にする。
- 公開を決めるまで、本番と Preview の両方を Worker 単位の Cloudflare Access（All traffic）で保護する。
  - custom domain の Preview には Cloudflare が `X-Robots-Tag: noindex` を自動で付けない。
  - Preview 配信 workflow で `dist/_headers` に `X-Robots-Tag: noindex` を付与する。
- 存在しないパスには 404 を返す（`not_found_handling: "404-page"`）。404 ページは別の issue（#141）で扱う。
- 既存 zone（`fukuemon.dev` など他リポジトリの Terraform が管理する zone）を共有するときは `data "cloudflare_zone"` を使う。
  - 同じ zone を 2 つの Terraform state に入れない。
- Preview 用の custom domain（`*.previews.<ドメイン>`）は `cloudflare_workers_custom_domain` で Terraform が管理する。
  - `enabled = false` と `previews_enabled = true` を設定する。
  - zone の 2 階層目以降（例: `previews.<名前>.<zone>`）は Preview URL が 3 階層目になる。
  - Cloudflare の公式文書では Advanced Certificate Manager（月 $10/zone）と Total TLS が要る場合がある。
  - 1 階層目（例: `previews-<名前>.<zone>`）へ切り替えられる変数 `preview_hostname` を用意する。
- 初回構築は `-target=cloudflare_worker.corporate_site` で Worker の箱だけ先に作る。
  - 先に Cloudflare Access（All traffic）を有効にしてから、初回 deploy と custom domain の作成へ進む。

## 理由（Why）

- 開発環境を同じ Worker の `develop` Preview にすると、Worker と Access の設定を 1 つに保てる。
  - PR の Preview と同じ仕組みで運用できる。
- Worker の箱を先に作り Access を有効にしてから deploy すると、未認証で URL が公開される時間をなくせる。
- `fukuemon.dev` のリポジトリは `cloudflare_zone` を管理しているため、`kufu-apps` 側で重複管理を避ける必要がある。
- `cloudflare/cloudflare` provider v5.30.0 が `enabled` と `previews_enabled` に対応しており、Terraform 管轄を保てる。

## 捨てた案とトレードオフ

- **不採用案（開発環境を別 Worker にする）:** `env.develop` で別の Worker を作ると、管理対象が倍になる。
- **不採用案（`single-page-application`）:** 存在しない URL に 200 で `index.html` を返す挙動は、静的サイトとして適切でない。
- **受け入れた制約:** `develop` の Preview と PR の Preview は `previews` ブロックと preview 用 secret を共有する。
  - 開発環境と PR で別の secret が要るときは、別 Worker へ分ける。
- **受け入れた制約:** 404 ページ（#141）を実装するまで、存在しない URL では空の 404 応答が返る。

## 見直す条件

- 開発環境と PR の Preview で異なる runtime secret や binding を分ける必要が生じた。
- corporate-site を一般公開し、Cloudflare Access を All traffic から Previews only へ切り替える判断をした。
- 専用の独自ドメインと専用 zone を取得し、zone・DNS・TLS を `kufu-apps` の Terraform state で管理する方針へ変えた。

## 関連

- [infra code を Kufu Monorepo に置き、Workers static assets で配信し、基盤を Terraform、deploy と runtime の設定を Wrangler で管理する](infra-monorepo-workers-terraform-wrangler.md)
- [サブドメインに分ける規則を決め、1 つの配信物を 1 つの Worker とホスト名に割り当てる](subdomains-and-workers.md)
- 出典: [Cloudflare: Previews Custom domains](https://developers.cloudflare.com/workers/previews/custom-domains/)
- 出典: [Cloudflare: Cloudflare Access for Workers](https://developers.cloudflare.com/workers/configuration/cloudflare-access/)
