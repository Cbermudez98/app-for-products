locals {
  name_prefix    = "${var.project_name}-${var.environment}"
  payment_origin = regex("^https?://[^/]+", var.payment_api_url)
}

module "front" {
  source = "./modules/front"

  name_prefix   = local.name_prefix
  image_origins = var.image_origins
  connect_origins = [
    "https://*.execute-api.${var.aws_region}.amazonaws.com",
    local.payment_origin,
  ]
}

module "api" {
  source = "./modules/api"

  name_prefix       = local.name_prefix
  lambda_source_dir = "${path.root}/../api/.lambda"
  cors_origins      = ["https://${module.front.domain_name}"]
  database          = var.database

  environment_variables = {
    PAYMENT_API_URL       = var.payment_api_url
    PAYMENT_PUBLIC_KEY    = var.payment_public_key
    BASE_FEE_IN_CENTS     = tostring(var.base_fee_in_cents)
    DELIVERY_FEE_IN_CENTS = tostring(var.delivery_fee_in_cents)
  }
  sensitive_environment_variables = {
    PAYMENT_PRIVATE_KEY      = var.payment_private_key
    PAYMENT_INTEGRITY_SECRET = var.payment_integrity_secret
  }

  throttling_rate_limit  = var.api_throttling_rate_limit
  throttling_burst_limit = var.api_throttling_burst_limit
}
