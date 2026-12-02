import { HttpModule as NestHttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { HttpService } from './http.service';

@Module({
  imports: [NestHttpModule],
  providers: [
    {
      provide: CONSTANTS.HTTP_PORT,
      useClass: HttpService,
    },
  ],
  exports: [CONSTANTS.HTTP_PORT],
})
export class HttpModule {}
