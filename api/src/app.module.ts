import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductsModule } from './modules/products/infrastructure/products.module';
import { TransactionsModule } from './modules/transactions/infrastructure/transactions.module';
import { CustomersModule } from './modules/customers/infrastructure/customers.module';
import { DeliveriesModule } from './modules/deliveries/infrastructure/deliveries.module';
import { CoreModule } from './modules/core/core.module';
import { SharedModule } from './modules/shared/shared.module';

@Module({
  imports: [
    ProductsModule,
    TransactionsModule,
    CustomersModule,
    DeliveriesModule,
    CoreModule,
    SharedModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
