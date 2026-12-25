# infra

Cloudflare の基盤を Terraform で管理する手順。  
管轄と credential の分け方は [基盤と配信の ADR](../docs/adr/infra-monorepo-workers-terraform-wrangler.md) と [サブドメインの ADR](../docs/adr/subdomains-and-workers.md) にある。

## Prerequisites

- Terraform 1.11 以上（`backend "s3"` の `use_lockfile` を使う）
- bootstrap 用の API token（手元のみ。権限は Account / Workers R2 Storage / Edit）
- apply 用の API token（GitHub の `infra` environment に置く）
- R2 の S3 互換 access key（R2 の画面から発行した `Access Key ID` と `Secret Access Key`）

変数の値は各ディレクトリの `terraform.tfvars` に置く。  
`.gitignore` が `*.tfvars` と `*.tfstate*` を除外するためコミットされない。

## 初めて基盤を作る

URL を Cloudflare Access で閉じる前に公開状態を作らないよう、次の順で進める。

1. 手元で `infra/bootstrap/` を apply し、state 用の R2 バケットを作る。
2. GitHub の `infra` environment から **Terraform Apply** を `scope=worker-only` で実行し、`cloudflare_worker` の箱だけを作る。
3. Cloudflare dashboard で Worker（`kufu-corporate-site`）の **Access**（**All traffic**）を有効にする。
4. `wrangler deploy`（または workflow）で初回のバージョンを配信する。
5. **Terraform Apply** を `scope=all`・`mode=plan` で確認してから `mode=apply` で実行し、本番と Preview の custom domain を張る。

## 検証コマンド

credential なしで書式と構文を検証する。

```sh
pnpm infra:check
```
