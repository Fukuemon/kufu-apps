# 独自ドメインの custom domain。site_domain が空の間は作らず、workers.dev の URL を使う。
resource "cloudflare_workers_custom_domain" "corporate_site" {
  count = var.site_domain == "" ? 0 : 1

  account_id       = var.account_id
  zone_id          = data.cloudflare_zone.site[0].id
  hostname         = var.site_domain
  service          = cloudflare_worker.corporate_site.name
  enabled          = true
  previews_enabled = false
}

# Preview 専用の custom domain（*.previews.<ドメイン>）。
# 本番のサブドメインとワイルドカードが衝突しないよう、専用のホスト名にする。
resource "cloudflare_workers_custom_domain" "corporate_site_previews" {
  count = var.site_domain == "" ? 0 : 1

  account_id       = var.account_id
  zone_id          = data.cloudflare_zone.site[0].id
  hostname         = "previews.${var.site_domain}"
  service          = cloudflare_worker.corporate_site.name
  enabled          = false
  previews_enabled = true
}
