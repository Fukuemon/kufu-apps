# corporate-site の開発環境を `develop` の Preview にし、公開まで本番と Preview を Cloudflare Access で保護する（案）

## 決定

- Worker 名は `kufu-corporate-site` にする。
- 開発環境は同じ Worker の `develop` Preview（`wrangler preview --name develop`）にする。
- 公開を決めるまで、本番と Preview の両方を Worker 単位の Cloudflare Access（All traffic）で保護する。
  - Preview 配信の workflow は `dist/_headers` に `X-Robots-Tag: noindex` を足す。
- 存在しないパスには `not_found_handling: "404-page"` で 404 を返す。404 ページは別の issue #141 で扱う。
- 独自ドメインは Kufu 専用のドメインを取る。取る時期はこの ADR では決めない。ドメイン名は未定。
  - ドメインは Terraform の変数 `site_domain` で渡す。`site_domain` が空の間は、独自ドメインのリソースを作らない。
- 独自ドメインを取るまでは、Access のログインを付けた `workers.dev` の URL を確認用に使う。
  - 独自ドメインが決まるまでは、`wrangler.jsonc` の `workers_dev` と `preview_urls` を `true` にする。
- 初回は Worker の箱（`cloudflare_worker`）だけを先に作る。Access を有効にしてから、deploy 用の token を登録して配信する。
  - Cloudflare の画面で Access を先に有効にできないときは、deploy 用の token を登録せず、配信しないで、オーナーに尋ね直す。

## 理由（Why）

- 開発環境を同じ Worker の `develop` Preview にすると、Worker と Access の設定が 1 つで済み、PR の Preview と同じ仕組みで運用できる。
- 独自ドメインを取る前に、配信と Access の設定を確認できる。
- Worker 単位の Access は、その Worker の `workers.dev`、custom domain、Preview の URL をまとめて保護する。後で custom domain を足しても、Access の設定を作り直さずに済む。
- deploy 用の token が無い間、配信の workflow は何も配信しない。Access を有効にしてから token を登録する順序で、その前に公開の URL ができるのを防ぐ。

## 捨てた案とトレードオフ

- 開発環境を別 Worker にする案は採用しなかった。`env.develop` で別の Worker を作ると、管理対象が倍になるため。
- `single-page-application` にする案は採用しなかった。存在しない URL に 200 で `index.html` を返す挙動は、静的サイトとして適切でないため。
- 独自ドメインが決まるまで Worker を作らない案は採用しなかった。独自ドメインを取るまで、配信と Access の設定を確認できないため。
- アカウントの全 Worker を Access で保護する案は採用しなかった。同じアカウントのほかの Worker にもログインが必要になるため。
- 独自ドメインと違い、`workers.dev` の URL には zone の WAF や Rate Limiting の設定が適用されないという制約を受け入れた。`/api/contact` を公開する前に独自ドメインへ移す。
- `develop` の Preview と PR の Preview が `previews` ブロックと preview 用 secret を共有する制約を受け入れた。開発環境と PR で別の secret が要るときは、別 Worker へ分ける。
- issue #141 で 404 ページを実装するまで、存在しない URL では空の 404 応答が返る制約を受け入れた。

## 見直す条件

- 独自ドメインを取った。`workers_dev` と `preview_urls` を `false` にし、custom domain へ移る。zone、DNS、TLS を Terraform の state でどう管理するかも、custom domain へ移るときに決める。
- 開発環境と PR の Preview で、runtime secret や binding を分ける必要が生じた。
- corporate-site を一般公開し、Access を All traffic から Previews only へ切り替える判断をした。

## 関連

- [infra code を Kufu Monorepo に置き、Workers static assets で配信し、基盤を Terraform、deploy と runtime の設定を Wrangler で管理する](infra-monorepo-workers-terraform-wrangler.md)
- [サブドメインに分ける規則を決め、1 つの配信物を 1 つの Worker とホスト名に割り当てる](subdomains-and-workers.md)
- 出典: [Cloudflare: Cloudflare Access for Workers](https://developers.cloudflare.com/workers/configuration/cloudflare-access/)
- 出典: [Cloudflare: workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
- 出典: [Cloudflare: Previews Custom domains](https://developers.cloudflare.com/workers/previews/custom-domains/)
