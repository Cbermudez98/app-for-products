variable "name_prefix" {
  description = "Prefix for every resource name."
  type        = string
}

variable "price_class" {
  description = "CloudFront edge locations to serve from."
  type        = string
  default     = "PriceClass_100"
}

variable "connect_origins" {
  description = "Origins the front may call with fetch."
  type        = list(string)
}

variable "image_origins" {
  description = "Origins the front may load images from."
  type        = list(string)
  default     = []
}

variable "docs_path" {
  description = "Path where the API code documentation is published."
  type        = string
  default     = "docs"
}
