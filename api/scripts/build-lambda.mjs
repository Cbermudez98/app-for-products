import { execSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { build } from 'esbuild';

const OUT_DIR = '.lambda';

const OPTIONAL_DEPENDENCIES = [
  '@nestjs/microservices',
  '@nestjs/microservices/microservices-module',
  '@nestjs/websockets/socket-module',
  '@fastify/static',
  'class-transformer/storage',
  'mysql',
  'mysql2',
  'oracledb',
  'sqlite3',
  'better-sqlite3',
  'sql.js',
  'mssql',
  'mongodb',
  'redis',
  'ioredis',
  'pg-native',
  'pg-query-stream',
  'typeorm-aurora-data-api-driver',
  'react-native-sqlite-storage',
  '@sap/hana-client',
  '@sap/hana-client/extension/Stream',
  'hdb-pool',
  '@google-cloud/spanner',
];

const STATIC_DEPENDENCIES = ['swagger-ui-dist'];

const require = createRequire(import.meta.url);

rmSync(OUT_DIR, { recursive: true, force: true });
execSync('npm run build', { stdio: 'inherit' });

await build({
  entryPoints: ['dist/lambda.js'],
  outfile: `${OUT_DIR}/lambda.js`,
  bundle: true,
  platform: 'node',
  target: 'node24',
  format: 'cjs',
  minify: true,
  keepNames: true,
  legalComments: 'none',
  banner: {
    js: 'const importMetaUrl = require("node:url").pathToFileURL(__filename).href;',
  },
  define: { 'import.meta.url': 'importMetaUrl' },
  external: [...OPTIONAL_DEPENDENCIES, ...STATIC_DEPENDENCIES],
  logLevel: 'info',
});

for (const name of STATIC_DEPENDENCIES) {
  const source = dirname(require.resolve(`${name}/package.json`));
  cpSync(source, `${OUT_DIR}/node_modules/${name}`, { recursive: true });
}
