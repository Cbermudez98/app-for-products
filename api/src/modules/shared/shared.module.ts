import { Module } from '@nestjs/common';
import { HttpModule } from './infrastructure/http/http.module';

@Module({
  imports: [HttpModule],
  exports: [HttpModule],
})
export class SharedModule {}
