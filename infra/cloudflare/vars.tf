# plan のログは public リポジトリでは誰でも読める。sensitive を外すと ID が出る
variable "account_id" {
  description = "Cloudflare の account ID"
  type        = string
  sensitive   = true
}

variable "site_domain" {
  description = "corporate-site を配信する独自ドメイン。空の間は独自ドメインの資源を作らない"
  type        = string
  default     = ""
}

variable "zone_id" {
  description = "独自ドメインの Cloudflare zone ID。site_domain を指定するときに必要"
  type        = string
  default     = ""
  sensitive   = true

  validation {
    condition     = var.site_domain == "" || var.zone_id != ""
    error_message = "site_domain を指定するときは zone_id も指定する。"
  }
}

variable "worker_name" {
  description = "corporate-site を配信する Worker の名前（apps/corporate-site/wrangler.jsonc の name と一致させる）"
  type        = string
  default     = "kufu-corporate-site"
}
