"""Crea el secreto de base de datos cuando LocalStack está listo."""

import json
import os

import boto3

client = boto3.client(
    "secretsmanager",
    endpoint_url="http://localhost:4566",
    region_name=os.environ["AWS_DEFAULT_REGION"],
    aws_access_key_id="test",
    aws_secret_access_key="test",
)

name = os.environ["SECRET_NAME"]

# Mismas llaves que IDatabaseSecret
value = json.dumps(
    {
        "host": os.environ["DB_HOST"],
        "port": int(os.environ["DB_PORT"]),
        "username": os.environ["DB_USERNAME"],
        "password": os.environ["DB_PASSWORD"],
        "dbName": os.environ["DB_NAME"],
    }
)

try:
    client.create_secret(Name=name, SecretString=value)
except client.exceptions.ResourceExistsException:
    client.put_secret_value(SecretId=name, SecretString=value)

print(f"Secret '{name}' ready")
