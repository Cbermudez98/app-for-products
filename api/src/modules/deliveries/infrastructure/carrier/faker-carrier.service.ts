import { Injectable } from '@nestjs/common';
import { faker } from '@faker-js/faker/locale/es';
import { ICarrier } from '@modules/deliveries/domain/entity/delivery.entity';
import { ICarrierPort } from '@modules/deliveries/domain/port/carrier.port';

const COMPANIES = [
  'Envíos Rápidos',
  'Mensajería Andina',
  'Logística del Caribe',
  'Transportes del Valle',
];
const MIN_DELIVERY_DAYS = 1;
const MAX_DELIVERY_DAYS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class FakerCarrierService implements ICarrierPort {
  assign(): ICarrier {
    const days = faker.number.int({
      min: MIN_DELIVERY_DAYS,
      max: MAX_DELIVERY_DAYS,
    });
    return {
      company: faker.helpers.arrayElement(COMPANIES),
      trackingNumber: `GU${faker.string.numeric(10)}`,
      driverName: `${faker.person.firstName()} ${faker.person.lastName()}`,
      vehiclePlate: faker.helpers.fromRegExp(/[A-Z]{3}[0-9]{3}/),
      estimatedDeliveryAt: new Date(Date.now() + days * DAY_MS),
    };
  }
}
