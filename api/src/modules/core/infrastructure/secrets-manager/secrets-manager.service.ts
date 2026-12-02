import { Injectable } from '@nestjs/common';
import {
  SecretsManagerClient,
  GetSecretValueCommand,
} from '@aws-sdk/client-secrets-manager';
import { ConfigService } from '@nestjs/config';
import { IEnv } from '../config/env.schema';

@Injectable()
export class SecretsManagerService {
  constructor(private readonly configService: ConfigService<IEnv, true>) {}
  async getSecret<T>(secretName: string): Promise<T> {
    const region = this.configService.get('AWS_REGION', { infer: true });
    const client = new SecretsManagerClient({ region });
    const response = await client.send(
      new GetSecretValueCommand({
        SecretId: secretName,
      }),
    );
    if (!response.SecretString) {
      throw new Error('Secret not found');
    }

    const secret = JSON.parse(response.SecretString) as T;
    return secret;
  }
}
