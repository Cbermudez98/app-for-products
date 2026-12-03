variable "project_name" {
  description = "Prefix for every resource name."
  type        = string
  default     = "app-for-products"
}

variable "environment" {
  description = "Deployment environment, used in names and tags."
  type        = string
  default     = "prod"
}

variable "aws_region" {
  description = "Region for the API, the bucket and the secrets."
  type        = string
  default     = "us-east-1"
}

variable "database" {
  description = "Postgres connection stored in Secrets Manager."
  type = object({
    host     = string
    port     = number
    username = string
    password = string
    dbName   = string
  })
  sensitive = true
}

variable "payment_api_url" {
  description = "Base URL of the payment gateway sandbox."
  type        = string
}

variable "payment_public_key" {
  description = "Public key of the payment gateway, stored in Secrets Manager on the first deploy."
  type        = string
  sensitive   = true
}

variable "payment_private_key" {
  description = "Private key of the payment gateway, stored in Secrets Manager on the first deploy."
  type        = string
  sensitive   = true
}

variable "payment_integrity_secret" {
  description = "Integrity secret used to sign payments, stored in Secrets Manager on the first deploy."
  type        = string
  sensitive   = true
}

variable "base_fee_in_cents" {
  description = "Base fee added to every purchase."
  type        = number
  default     = 300000
}

variable "delivery_fee_in_cents" {
  description = "Delivery fee added to every purchase."
  type        = number
  default     = 1000000
}

variable "api_throttling_rate_limit" {
  description = "Steady requests per second allowed by API Gateway."
  type        = number
  default     = 20
}

variable "api_throttling_burst_limit" {
  description = "Request burst allowed by API Gateway."
  type        = number
  default     = 40
}

variable "image_origins" {
  description = "Origins the front may load product images from."
  type        = list(string)
  default     = ["https://picsum.photos", "https://fastly.picsum.photos"]
}
