---
type: context
title: 基盤と運用
description: 環境ごとの用途、Cloudflare に任せること、基盤の管轄と取り決め、問い合わせフォームが基盤に求めるもの、公開の条件、観測点、シークレットの置き場
status: draft
governs:
  - .github/workflows/
  - apps/corporate-site/astro.config.mjs
  - apps/corporate-site/wrangler.jsonc
  - apps/corporate-site/public/_headers
  - infra/
verified_commit: 81f85da2744f320f44040307f1ec854f705f7c79
---

# 基盤と運用

公開の基盤は Cloudflare とし、Cloudflare Workers static assets（Worker `kufu-corporate-site`）から配信する。  
基盤のコード（Terraform）はこのリポジトリの `infra/` に置き、アプリの deploy と runtime の設定は Wrangler（`apps/corporate-site/wrangler.jsonc`）で管理する。  
ADR: [infra code を Kufu Monorepo に置き、Workers static assets で配信し、基盤を Terraform、deploy と runtime の設定を Wrangler で管理する](../docs/adr/infra-monorepo-workers-terraform-wrangler.md)

- `apps/corporate-site` は Astro で静的に生成（`output: "static"`）し、ビルドの成果物（`dist/`）を Cloudflare Workers static assets から配信する。
- API か BFF を入れない限り、Node.js の常駐するサーバーと専用の VM を前提にしない。
- 静的なアセット（画像、動画、フォント）は、Cloudflare の CDN から配信する前提で最適化する。
- DNS、TLS、キャッシュ、圧縮は Cloudflare の標準の機能に任せ、app の側で重ねて実装しない。
  - セキュリティヘッダーと `/_astro/*` のキャッシュ設定は `apps/corporate-site/public/_headers` に置く。
- Cloudflare 固有の設定が app の実装に漏れないよう、framework の設定と deploy の設定の責務を分ける。
- Terraform の plan と apply の手順、bootstrap の順序、残った Preview の削除手順は [infra/README.md](../infra/README.md) にある。

## Environments

環境と用途は次のとおり。  
ADR: [corporate-site の開発環境を `develop` の Preview にし、公開まで本番と Preview を Cloudflare Access で保護する](../docs/adr/corporate-site-workers-environments-and-access.md)

- local: 開発者がローカル環境で確認する。`pnpm dev` で app を起動し、Cloudflare への依存を持ち込まない。
- preview: pull request ごとに確認する。
  - `.github/workflows/preview-corporate-site.yml` が Workers の Preview（`wrangler preview --name pr-<番号>`）を配信し、URL をコメントする。
  - pull request を閉じると、同じ workflow の cleanup job が Preview を削除する。
- 開発（検証）: `develop` にマージした変更を、本番環境に反映する前に確認する。
  - `.github/workflows/preview-corporate-site.yml` が、同じ Worker の `develop` Preview（`wrangler preview --name develop`）を配信する。
- production: 公開するサイト。
  - `main` への push で `.github/workflows/deploy-corporate-site.yml` が `wrangler deploy` を実行し、Worker `kufu-corporate-site` へ配信する。

独自ドメインは未定。  
独自ドメインが決まるまでは、`apps/corporate-site/wrangler.jsonc` の `workers_dev` と `preview_urls` を `true` にし、`workers.dev` の URL を使う。

- 本番の URL: <https://kufu-corporate-site.emon-apps.workers.dev>
- 開発環境の URL: <https://develop-kufu-corporate-site.emon-apps.workers.dev>

本番と全ての Preview（`develop` と pull request ごとの Preview）は、Worker 単位の Cloudflare Access（All traffic）のログインで保護する。  
本番のログインは、公開を決めるまで付けておく。

検索エンジンへの制御は、`apps/corporate-site/public/_headers` と配信の workflow で行う。  
`apps/corporate-site/public/_headers` には `X-Robots-Tag: noindex` を書かない。  
Preview 配信（`.github/workflows/preview-corporate-site.yml`）は、ビルド後の `dist/_headers` に `X-Robots-Tag: noindex` を追記して配信する。  
本番配信（`.github/workflows/deploy-corporate-site.yml`）は、ビルド後の `dist/_headers` に `X-Robots-Tag` が無いことを確認して配信する。

開発環境と pull request の Preview は、`wrangler.jsonc` の `previews` ブロックと preview 用のシークレットを共有する。  
本番と Preview で runtime secret の実値は共有しない。

本番も Preview も、GitHub Actions 上で `pnpm --filter @kufu/corporate-site build` を実行し、同じビルドの流れを通った成果物を配信する。  
preview の URL で、layout の崩れ、リンク、フォームの導線、SEO の metadata をレビューする。  
pull request の単位で安全に確認できることを、コーポレートサイトの改修の標準の流れに含める。

### 基盤の管轄と取り決め

Terraform と Wrangler で、同じリソースを両方から管理しない。  
別リポジトリ `kufu-infra` への外部依頼は行わず、このリポジトリ内の `infra/` と `apps/corporate-site/wrangler.jsonc` で完結させる。

- Terraform（`infra/`）
  - Worker のリソース（`cloudflare_worker`）
  - 独自ドメインの custom domain（`cloudflare_workers_custom_domain`、`site_domain` 指定時）
  - Terraform state 用の R2 バケット（`infra/bootstrap/`）
  - 将来の Rate Limiting ルール
- Wrangler（`apps/corporate-site/wrangler.jsonc`）
  - Worker の中身（assets、version、deployment）
  - `observability`、`workers_dev`、`preview_urls`、`previews` ブロック
  - runtime secret

Worker 名は、`infra/cloudflare/vars.tf` の `worker_name` と `wrangler.jsonc` の `name` で一致させる。  
Terraform の `plan` と `apply` は、`.github/workflows/terraform-apply.yml` の手動起動と `infra` environment の承認を通す。

### 問い合わせフォームが基盤に求めるもの

問い合わせフォームの送信（`/api/contact`）は未実装であり、実装するときは静的なアセットを配る Worker と同じ Worker の Worker script で中継する。  
静的な生成（`output: "static"`）を保ち、送信の endpoint だけに Worker script を使う。  
ADR: [corporate-site の問い合わせの送信は Cloudflare Workers の Worker script で中継する](../docs/adr/corporate-site-contact-form-on-worker.md)

- 同じ Worker の Worker script に依存する。送信の endpoint は `/api/contact`。
- 必要な runtime secret は、Resend の API key、メールの宛先、Cloudflare Turnstile の secret key。
- client に置く公開の値は、Turnstile の site key。
- メールが届くよう、送信のドメインで SPF と DKIM を検証できる状態にする。
- `/api/contact` を公開する前に独自ドメインへ移し、Cloudflare Rate Limiting のルールを設定する。
  - `workers.dev` の URL には zone の Rate Limiting が適用されないため。
  - Resend の無料の枠を使い切って送信できなくなるのを防ぐ。
  - 最初の値は、同じ IP から 1 分に 5 リクエストで、超えたら 429 を返す。運用で観測して調整する。

## Deployment Conditions

- preview でのレビュー（layout、リンク、フォーム、SEO）を通らない pull request は merge しない。
- 公開の判断には、deploy の成功だけでなく、preview での導線の確認を含める。
- 開発環境への deploy は、`develop` への merge（`.github/workflows/preview-corporate-site.yml`）を起点にする。
- production への deploy は、`main` への merge（`.github/workflows/deploy-corporate-site.yml`）を起点にする。手で deploy する流れを標準にしない。
  - `main` にマージするのは、`develop` からの反映と、`hotfix/<issue 番号>` からの緊急の修正。手順は [CONTRIBUTING.md の「ブランチとリリース」](../CONTRIBUTING.md#ブランチとリリース)にある。
- コーポレートサイトのアセットは、ライセンスと利用の許諾を確認してから使う。

## Health and Monitoring

- Cloudflare Analytics か Web Analytics を使えるときは、コーポレートサイトの性能と導線の計測の一次の観測点にする。
- 監視、ログ、分析の詳細は、フォームの導線か API の連携を採るときに、feature の Design Doc か ADR で決める。
- 正常と判断する観測点は未定。

## Rollback

戻すときの手順と、戻せない変更の扱いは未定。

## Secrets

- Cloudflare の上で扱うシークレット、token、API key は、client の側に出さず、環境ごとの管理に分ける。
- runtime secret の値は Terraform の state に載せず、Wrangler で投入する。preview と production で実値を共有しない。
- GitHub Actions の credential は、deploy 用（リポジトリのシークレット）と Terraform apply 用（`infra` environment のシークレット）に分ける。
- シークレットの値、Terraform の `*.tfvars`、`*.tfstate*`、`tfplan` をリポジトリに保存しない。
- フォームの保護と bot の対策が要るときは、Cloudflare Turnstile のような edge 側のサービスを候補に含める。
  - 問い合わせフォームのセキュリティの規則は [問い合わせフォームの Design Doc](../docs/design/features/contact-form/DesignDoc.md#セキュリティの規則) にある。
- 問い合わせフォームのように個人情報を扱うときは、扱いを feature の Design Doc に明記する。
  - 問い合わせフォームの内容の扱いは [codebase.md](codebase.md#state-ownership) にある。
- CMS か API を入れるときは、認証、権限、公開の流れ、プレビューの環境を設計する。設計は [CMS の Design Doc](../docs/design/features/cms/DesignDoc.md) にある。
