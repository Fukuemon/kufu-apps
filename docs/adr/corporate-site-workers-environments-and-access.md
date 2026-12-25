# corporate-site の開発環境を `develop` の Preview にし、公開まで本番と Preview を Cloudflare Access で保護する（案）

## 決定

- Worker 名は `kufu-corporate-site` とし、開発環境は同じ Worker の `develop` Preview（`wrangler preview --name develop`）にする。
- 公開を決めるまで、本番と Preview の両方を Worker 単位の Cloudflare Access（All traffic）で保護する。
  - Preview 配信の workflow は、`dist/_headers` に `X-Robots-Tag: noindex` を足す。
- 存在しないパスには 404 を返す（`not_found_handling: "404-page"`）。404 ページは別の issue（#141）で扱う。
- 独自ドメインは、Kufu 専用のドメインを取る。取る時期はこの ADR では決めず、ドメイン名は未定である。
  - ドメインは Terraform の変数 `site_domain` で渡す。空の間は、独自ドメインの資源を作らない。
- 仮の判断として、独自ドメインが決まるまでは `workers.dev` の URL を、Access のログインを付けて使う。
  - この間は、`wrangler.jsonc` の `workers_dev` と `preview_urls` を `true` にする。
- 初回は、Worker の箱だけを先に作る。Access を有効にしてから、deploy 用の token を登録して配信する。
  - Access を有効にできないときは、token を登録しない。

## 理由（Why）

- 開発環境を同じ Worker の `develop` Preview にすると、Worker と Access の設定が 1 つで済み、PR の Preview と同じ仕組みで運用できる。
- ドメインを取る前に、配信と Access の設定を確認できる。
- Worker 単位の Access は、その Worker の `workers.dev`、custom domain、Preview の URL をまとめて保護する。後で custom domain を足しても、設定を作り直さない。
- deploy 用の token が無い間、配信の workflow は何も配信しない。Access の前に公開の URL ができるのを、この順序で防ぐ。

## 捨てた案とトレードオフ

- **不採用案（開発環境を別 Worker にする）:** `env.develop` で別の Worker を作ると、管理対象が倍になる。
- **不採用案（`single-page-application`）:** 存在しない URL に 200 で `index.html` を返す挙動は、静的サイトとして適切でない。
- **不採用案（ドメインが決まるまで Worker を作らない）:** ドメインを取るまで、配信と Access の設定を確認できない。
- **不採用案（アカウントの全 Worker を Access で保護する）:** 同じアカウントのほかの Worker にもログインがかかる。
- **受け入れた制約:** `workers.dev` の URL は、独自ドメインと違い、zone の WAF や Rate Limiting の設定が適用されない。`/api/contact` を公開する前に独自ドメインへ移す。
- **受け入れた制約:** `develop` の Preview と PR の Preview は `previews` ブロックと preview 用 secret を共有する。開発環境と PR で別の secret が要るときは、別 Worker へ分ける。
- **受け入れた制約:** 404 ページ（#141）を実装するまで、存在しない URL では空の 404 応答が返る。

## 見直す条件

- 独自ドメインを取った。`workers_dev` と `preview_urls` を `false` にし、custom domain へ移る。zone、DNS、TLS を Terraform の state で管理する形も、このときに決める。
- 開発環境と PR の Preview で、runtime secret や binding を分ける必要が生じた。
- corporate-site を一般公開し、Access を All traffic から Previews only へ切り替える判断をした。

## 関連

- [infra code を Kufu Monorepo に置き、Workers static assets で配信し、基盤を Terraform、deploy と runtime の設定を Wrangler で管理する](infra-monorepo-workers-terraform-wrangler.md)
- [サブドメインに分ける規則を決め、1 つの配信物を 1 つの Worker とホスト名に割り当てる](subdomains-and-workers.md)
- 出典: [Cloudflare: Cloudflare Access for Workers](https://developers.cloudflare.com/workers/configuration/cloudflare-access/)
- 出典: [Cloudflare: workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
- 出典: [Cloudflare: Previews Custom domains](https://developers.cloudflare.com/workers/previews/custom-domains/)
