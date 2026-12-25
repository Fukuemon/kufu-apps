# infra

Cloudflare の基盤を Terraform で管理する手順。  
管轄と credential の分け方は [基盤と配信の ADR](../docs/adr/infra-monorepo-workers-terraform-wrangler.md) と [サブドメインの ADR](../docs/adr/subdomains-and-workers.md) にある。

## Prerequisites

- Terraform 1.11 以上
  - `backend "s3"` の `use_lockfile` を使う。
- bootstrap 用の API token
  - 手元のみで使う。
  - 権限は Workers R2 Storage の Edit。
- apply 用の API token
  - GitHub の `infra` environment に置く。
  - Worker を作るため、Workers の Admin が要る。
- R2 の S3 互換 access key
  - R2 の画面から発行した `Access Key ID` と `Secret Access Key`。

token と key の値は macOS のキーチェーンに置き、ファイルに書かない。  
`.gitignore` は `*.tfvars`、`*.tfstate*`、`tfplan` を除外する。

## 独自ドメイン

`site_domain` が空の間は、Worker の箱（`cloudflare_worker`）だけを作る。  
独自ドメインを指定するときに足す設定は次のとおり。

- GitHub の `infra` environment に variable `SITE_DOMAIN` と secret `CLOUDFLARE_ZONE_ID` を追加する。
- apply 用の token に、対象の zone に対する Zone の Read と Workers Routes の Write を付ける。

## 初めて基盤を作る

ログインを付ける前に公開の URL ができないよう、次の順で進める。

1. 手元で `infra/bootstrap/` を apply し、state 用の R2 バケットを作る。
2. **Terraform Apply** を `scope=worker-only` で実行し、`cloudflare_worker` の箱だけを作る。
3. Cloudflare dashboard の Worker `kufu-corporate-site` で、**Access** の **All traffic** を有効にする。有効にできないときは、ここで止める。
4. Worker `kufu-corporate-site` の **Domains** タブで、Preview の `workers.dev` URL を有効にする。
5. deploy 用の token を、対象の Worker だけの Editor で作り、GitHub の secret に登録する。
6. **Preview Corporate Site** で `develop` の Preview を配信し、ログインの画面が出ることを確認する。

## 検証コマンド

credential なしで書式と構文を検証する。

```sh
pnpm infra:check
```
