# Worker の箱だけを Terraform で管理する。
# version、deployment、runtime secret、observability、workers_dev、preview_urls は Wrangler の管轄である
# （docs/adr/infra-monorepo-workers-terraform-wrangler.md）。
resource "cloudflare_worker" "corporate_site" {
  account_id = var.account_id
  name       = var.worker_name
  logpush    = false
  tags       = ["kufu-apps", "corporate-site"]

  # constraint: provider は、書かない subdomain と observability を無効の値で埋める。
  # 無視しないと、apply で Wrangler が有効にした URL とログが無効になる。
  lifecycle {
    ignore_changes = [subdomain, observability]
  }
}
