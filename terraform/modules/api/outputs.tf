output "invoke_url" {
  description = "Root URL of the API Gateway stage."
  value       = aws_api_gateway_stage.api.invoke_url
}

output "base_url" {
  description = "Base URL of the API routes."
  value       = "${aws_api_gateway_stage.api.invoke_url}/api/v1"
}

output "docs_url" {
  description = "Swagger UI of the API."
  value       = "${aws_api_gateway_stage.api.invoke_url}/api/docs"
}

output "function_name" {
  description = "Name of the Lambda function."
  value       = aws_lambda_function.api.function_name
}

output "shipments_queue_url" {
  description = "SQS queue of the simulated carrier."
  value       = aws_sqs_queue.shipments.url
}

output "shipments_dlq_name" {
  description = "Dead-letter queue of the simulated carrier."
  value       = aws_sqs_queue.shipments_dlq.name
}
