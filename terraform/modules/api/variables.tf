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

variable "sensitive_environment_variables" {
  description = "Secret settings passed to the function."
  type        = map(string)
  default     = {}
  sensitive   = true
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
