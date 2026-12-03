output "bucket_name" {
  description = "Bucket that receives the front build."
  value       = aws_s3_bucket.site.bucket
}

output "distribution_id" {
  description = "CloudFront distribution serving the front."
  value       = aws_cloudfront_distribution.site.id
}

output "domain_name" {
  description = "CloudFront domain of the front."
  value       = aws_cloudfront_distribution.site.domain_name
}

output "docs_path" {
  description = "Path where the API code documentation is published."
  value       = var.docs_path
}
