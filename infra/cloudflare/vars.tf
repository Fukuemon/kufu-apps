# plan のログは public リポジトリでは誰でも読める。sensitive を外すと ID が出る
variable "account_id" {
  description = "Cloudflare の account ID"
  type        = string
  sensitive   = true
}

variable "zone_id" {
  description = "対象の Cloudflare zone ID"
  type        = string
  sensitive   = true
}

variable "site_domain" {
  description = "corporate-site を配信する独自ドメイン。実在するドメインの仮の値は置かず、変数または tfvars から渡す"
  type        = string
}

variable "preview_hostname" {
  description = "Preview 用の custom domain のホスト名。未指定のときは previews.<site_domain> を使う"
  type        = string
  default     = null
}

variable "worker_name" {
  description = "corporate-site を配信する Worker の名前（apps/corporate-site/wrangler.jsonc の name と一致させる）"
  type        = string
  default     = "kufu-corporate-site"
}
