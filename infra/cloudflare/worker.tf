# Worker の箱だけを Terraform で管理する。
# version、deployment、runtime secret、observability、workers_dev、preview_urls は
# Wrangler の管轄のため、ここでは設定しない（docs/adr/infra-monorepo-workers-terraform-wrangler.md）。
resource "cloudflare_worker" "corporate_site" {
  account_id = var.account_id
  name       = var.worker_name
  logpush    = false
  tags       = ["kufu-apps", "corporate-site"]
}
