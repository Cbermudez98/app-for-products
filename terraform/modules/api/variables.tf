variable "name_prefix" {
  description = "Prefix for every resource name."
  type        = string
}

variable "lambda_source_dir" {
  description = "Folder with the bundled API."
  type        = string
}

variable "lambda_handler" {
  description = "Handler exported by the built API."
  type        = string
  default     = "lambda.handler"
}

variable "lambda_runtime" {
  description = "Node.js runtime of the function."
  type        = string
  default     = "nodejs24.x"
}

variable "lambda_memory_size" {
  description = "Memory of the function in MB."
  type        = number
  default     = 1024
}

variable "lambda_timeout" {
  description = "Seconds a request may run before Lambda stops it."
  type        = number
  default     = 29
}

variable "log_retention_days" {
  description = "Days the function logs are kept."
  type        = number
  default     = 14
}

variable "cors_origins" {
  description = "Origins allowed to call the API."
  type        = list(string)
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

variable "environment_variables" {
  description = "Plain settings passed to the function."
  type        = map(string)
  default     = {}
}

variable "payment_credentials" {
  description = "First value of the payment gateway secret. Later rotations are made in Secrets Manager and Terraform keeps them."
  type = object({
    publicKey       = string
    privateKey      = string
    integritySecret = string
  })
  sensitive = true
}

variable "stage_name" {
  description = "API Gateway stage."
  type        = string
  default     = "prod"
}

variable "throttling_rate_limit" {
  description = "Steady requests per second allowed by API Gateway."
  type        = number
}

variable "throttling_burst_limit" {
  description = "Request burst allowed by API Gateway."
  type        = number
}

variable "shipment_step_delay_seconds" {
  description = "Seconds between two steps of the simulated carrier. A shipment that does not move for 5 minutes fails, so a step must be much shorter."
  type        = number
  default     = 60

  validation {
    condition     = var.shipment_step_delay_seconds >= 0 && var.shipment_step_delay_seconds <= 120
    error_message = "The delay must be between 0 and 120 seconds, well below the 5 minutes after which a shipment fails."
  }
}

variable "shipment_batch_size" {
  description = "Shipment messages the function receives per invocation."
  type        = number
  default     = 5
}

variable "shipment_max_concurrency" {
  description = "Concurrent invocations SQS may use, so the queue never takes all the capacity of the API."
  type        = number
  default     = 2
}

variable "shipment_max_receive_count" {
  description = "Attempts before a shipment message goes to the dead-letter queue."
  type        = number
  default     = 3
}

variable "scheduled_jobs_expression" {
  description = "EventBridge schedule of the background jobs."
  type        = string
  default     = "rate(1 minute)"
}
