import { ConfigService } from '@nestjs/config';
import { IEnv } from '../config/env.schema';
import { SecretsManagerService } from '../secrets-manager/secrets-manager.service';
import { getDatabaseConfig } from './database.config';

describe('getDatabaseConfig', () => {
  let configService: { get: jest.Mock };
  let secretsManagerService: { getSecret: jest.Mock };

  beforeEach(() => {
    configService = { get: jest.fn().mockReturnValue('database-secret') };
    secretsManagerService = {
      getSecret: jest.fn().mockResolvedValue({
        host: 'db.test',
        port: 5432,
        username: 'app',
        password: 'password',
        dbName: 'store',
      }),
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('builds the postgres options from the secret', async () => {
    const config = await getDatabaseConfig(
      configService as unknown as ConfigService<IEnv, true>,
      secretsManagerService as unknown as SecretsManagerService,
    );

    expect(secretsManagerService.getSecret).toHaveBeenCalledWith(
      'database-secret',
    );
    expect(config).toMatchObject({
      type: 'postgres',
      host: 'db.test',
      port: 5432,
      username: 'app',
      password: 'password',
      database: 'store',
      synchronize: false,
    });
  });
});
