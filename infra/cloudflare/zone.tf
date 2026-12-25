# 独自ドメインの zone を参照する。site_domain が空の間は作らない。
data "cloudflare_zone" "site" {
  count   = var.site_domain == "" ? 0 : 1
  zone_id = var.zone_id
}
