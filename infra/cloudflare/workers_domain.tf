locals {
  preview_hostname = coalesce(var.preview_hostname, "previews.${var.site_domain}")
}

# corporate-site の本番用 custom domain。
# Preview のルーティングは専用のホスト名へ分けるため previews_enabled = false にする。
resource "cloudflare_workers_custom_domain" "corporate_site" {
  account_id       = var.account_id
  zone_id          = data.cloudflare_zone.site.id
  hostname         = var.site_domain
  service          = cloudflare_worker.corporate_site.name
  enabled          = true
  previews_enabled = false
}

# corporate-site の Preview 専用 custom domain（*.previews.<ドメイン>）。
# 本番のサブドメインとワイルドカードが衝突しないよう専用ホスト名にし、Preview だけを配信する。
resource "cloudflare_workers_custom_domain" "corporate_site_previews" {
  account_id       = var.account_id
  zone_id          = data.cloudflare_zone.site.id
  hostname         = local.preview_hostname
  service          = cloudflare_worker.corporate_site.name
  enabled          = false
  previews_enabled = true
}
