import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { runScheduledJobs } from './scheduled-jobs';

const INTERVAL_MS = 60_000;

const bootstrap = async () => {
  const app = await NestFactory.createApplicationContext(AppModule);
  const logger = new Logger('Scheduler');
  const tick = () =>
    runScheduledJobs(app).catch((error: unknown) =>
      logger.error('The scheduled jobs failed', error),
    );

  logger.log(`Running the scheduled jobs every ${INTERVAL_MS / 1000} seconds`);
  await tick();
  setInterval(() => void tick(), INTERVAL_MS);
};
void bootstrap();
