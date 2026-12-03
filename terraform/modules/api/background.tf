resource "aws_sqs_queue" "shipments_dlq" {
  name                      = "${local.name}-shipments-dlq"
  message_retention_seconds = 1209600
  sqs_managed_sse_enabled   = true
}

resource "aws_sqs_queue" "shipments" {
  name                       = "${local.name}-shipments"
  visibility_timeout_seconds = var.lambda_timeout * 6
  message_retention_seconds  = 345600
  sqs_managed_sse_enabled    = true

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.shipments_dlq.arn
    maxReceiveCount     = var.shipment_max_receive_count
  })
}

resource "aws_sqs_queue_redrive_allow_policy" "shipments_dlq" {
  queue_url = aws_sqs_queue.shipments_dlq.id

  redrive_allow_policy = jsonencode({
    redrivePermission = "byQueue"
    sourceQueueArns   = [aws_sqs_queue.shipments.arn]
  })
}

data "aws_iam_policy_document" "shipments_queue" {
  statement {
    actions   = ["sqs:SendMessage"]
    resources = [aws_sqs_queue.shipments.arn]
  }

  statement {
    actions = [
      "sqs:ReceiveMessage",
      "sqs:DeleteMessage",
      "sqs:ChangeMessageVisibility",
      "sqs:GetQueueAttributes",
    ]
    resources = [aws_sqs_queue.shipments.arn]
  }
}

resource "aws_iam_role_policy" "shipments_queue" {
  name   = "use-shipments-queue"
  role   = aws_iam_role.lambda.id
  policy = data.aws_iam_policy_document.shipments_queue.json
}

resource "aws_lambda_event_source_mapping" "shipments" {
  event_source_arn        = aws_sqs_queue.shipments.arn
  function_name           = aws_lambda_function.api.arn
  batch_size              = var.shipment_batch_size
  function_response_types = ["ReportBatchItemFailures"]

  scaling_config {
    maximum_concurrency = var.shipment_max_concurrency
  }

  depends_on = [aws_iam_role_policy.shipments_queue]
}

resource "aws_cloudwatch_event_rule" "scheduled_jobs" {
  name                = "${local.name}-scheduled-jobs"
  description         = "Syncs pending payments and fails stalled shipments."
  schedule_expression = var.scheduled_jobs_expression
}

resource "aws_cloudwatch_event_target" "scheduled_jobs" {
  rule = aws_cloudwatch_event_rule.scheduled_jobs.name
  arn  = aws_lambda_function.api.arn
}

resource "aws_lambda_permission" "scheduled_jobs" {
  statement_id  = "AllowEventBridgeInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.scheduled_jobs.arn
}
