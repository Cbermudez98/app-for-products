terraform {
  backend "s3" {
    bucket       = "app-for-products-terraform-state"
    key          = "app-for-products/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}
