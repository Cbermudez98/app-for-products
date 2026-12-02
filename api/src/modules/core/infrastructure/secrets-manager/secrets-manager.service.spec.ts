import {
  GetSecretValueCommand,
  SecretsManagerClient,
} from '@aws-sdk/client-secrets-manager';
import { ConfigService } from '@nestjs/config';
import { IEnv } from '../config/env.schema';
import { SecretsManagerService } from './secrets-manager.service';

jest.mock('@aws-sdk/client-secrets-manager', () => ({
  SecretsManagerClient: jest.fn(),
  GetSecretValueCommand: jest.fn(),
}));

describe('SecretsManagerService', () => {
  let send: jest.Mock;
  let configService: { get: jest.Mock };
  let service: SecretsManagerService;

  beforeEach(() => {
    send = jest.fn();
    jest
      .mocked(SecretsManagerClient)
      .mockImplementation(() => ({ send }) as unknown as SecretsManagerClient);
    configService = { get: jest.fn().mockReturnValue('us-east-1') };
    service = new SecretsManagerService(
      configService as unknown as ConfigService<IEnv, true>,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('reads the secret from the configured region', async () => {
    send.mockResolvedValue({ SecretString: '{"host":"db.test"}' });

    const secret = await service.getSecret<{ host: string }>('database');

    expect(configService.get).toHaveBeenCalledWith('AWS_REGION', {
      infer: true,
    });
    expect(SecretsManagerClient).toHaveBeenCalledWith({ region: 'us-east-1' });
    expect(GetSecretValueCommand).toHaveBeenCalledWith({
      SecretId: 'database',
    });
    expect(secret).toEqual({ host: 'db.test' });
  });

  it('fails when the secret has no value', async () => {
    send.mockResolvedValue({});

    await expect(service.getSecret('database')).rejects.toThrow(
      'Secret not found',
    );
  });
});
