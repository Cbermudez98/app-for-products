#!/usr/bin/env bash
set -euo pipefail

dist="$1"
bucket="$2"
distribution_id="$3"

aws s3 sync "$dist/assets" "s3://$bucket/assets" --delete \
  --cache-control "public, max-age=31536000, immutable"

aws s3 sync "$dist" "s3://$bucket" --delete --exclude "assets/*" \
  --cache-control "no-cache"

aws cloudfront create-invalidation \
  --distribution-id "$distribution_id" \
  --paths "/*" \
  --query "Invalidation.Id" \
  --output text
