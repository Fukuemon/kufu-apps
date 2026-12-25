# 既存の zone を参照だけする。
# fukuemon.dev の zone を使う場合、cloudflare_zone リソースは fukuemon.dev リポジトリの
# Terraform state が管理しているため、同じリソースを 2 つの state に入れないよう data source を使う。
# 別の専用 zone を使う場合は、必要に応じて resource "cloudflare_zone" と import ブロックへ切り替える。
data "cloudflare_zone" "site" {
  zone_id = var.zone_id
}
