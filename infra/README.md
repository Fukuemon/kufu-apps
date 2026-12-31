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

`site_domain` が空の間は、Worker（`cloudflare_worker`）だけを作る。  
独自ドメインを指定するときに足す設定は次のとおり。

- GitHub の `infra` environment に variable `SITE_DOMAIN` と secret `CLOUDFLARE_ZONE_ID` を追加する。
- apply 用の token に、対象の zone に対する Zone の Read と Workers Routes の Write を付ける。

## 初めて基盤を作る

ログインを付ける前に公開の URL ができないよう、次の順で進める。

1. ローカル環境で `infra/bootstrap/` を apply し、state 用の R2 バケットを作る。
2. GitHub に `infra` environment を作る。承認者を設定し、使えるブランチを `develop` と `main` だけに制限する。管理者が保護を迂回できる設定を無効にする。environment の設定を確認してから、apply 用の secret を登録する。`infra` environment を作って保護を設定する前に **Terraform Apply** を実行すると、保護のない environment ができる。
3. **Terraform Apply** を `scope=worker-only` で実行し、`cloudflare_worker` だけを作る。
4. Cloudflare dashboard の Worker `kufu-corporate-site` で、**Access** の **All traffic** を有効にする。有効にできないときは、ここで止める。
5. Worker `kufu-corporate-site` の **Domains** タブで、Preview の `workers.dev` URL を有効にする。
6. deploy 用の token を、対象の Worker だけの Editor で作り、GitHub の secret に登録する。
7. **Preview Corporate Site** で `develop` の Preview を配信し、ログインの画面が出ることを確認する。

## apply の削除と置き換え

**Terraform Apply** の `mode=apply` は、plan に削除か置き換えがあると失敗する。  
削除か置き換えの内容を `mode=plan` のログで確認する。  
削除か置き換えを許可するときだけ、`allow_destroy` を `true` にして **Terraform Apply** を起動する。

## 残った Preview を削除する

コンフリクトのある PR を閉じると workflow が動かず、`pr-<番号>` の Preview が残る。  
Preview を削除する job が失敗したときも、`pr-<番号>` の Preview が残る。  
`pr-<番号>` の Preview が残ったときは、ローカル環境で次のコマンドを実行する。

```sh
(
  export CLOUDFLARE_API_TOKEN="$(security find-generic-password -a "$USER" -s kufu-apps-cf-deploy-token -w)"
  export CLOUDFLARE_ACCOUNT_ID="$(security find-generic-password -a "$USER" -s kufu-apps-cf-account-id -w)"
  pnpm --filter @kufu/corporate-site exec wrangler preview delete --name "pr-<番号>"
)
```

## 検証コマンド

credential なしで書式と構文を検証する。

```sh
pnpm infra:check
```
