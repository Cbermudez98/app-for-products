output "front_url" {
  description = "Public URL of the store."
  value       = "https://${module.front.domain_name}"
}

output "api_code_docs_url" {
  description = "Compodoc documentation of the API code."
  value       = "https://${module.front.domain_name}/${module.front.docs_path}/"
}

output "shipments_dlq_name" {
  description = "Dead-letter queue of the simulated carrier."
  value       = module.api.shipments_dlq_name
}

output "front_bucket" {
  description = "Bucket that receives the front build."
  value       = module.front.bucket_name
}

output "front_distribution_id" {
  description = "CloudFront distribution to invalidate after each front upload."
  value       = module.front.distribution_id
}

output "api_url" {
  description = "Base URL of the API, used as VITE_BACKEND_API_URL."
  value       = module.api.base_url
}

output "api_docs_url" {
  description = "Swagger UI of the API."
  value       = module.api.docs_url
}

output "docs_path" {
  description = "Path in the front distribution where the API code documentation is published."
  value       = module.front.docs_path
}
