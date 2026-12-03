import { FakerCarrierService } from './faker-carrier.service';

describe('FakerCarrierService', () => {
  const now = new Date('2026-12-02T10:00:00Z');
  const dayMs = 24 * 60 * 60 * 1000;

  let service: FakerCarrierService;

  beforeEach(() => {
    jest.useFakeTimers({ now });
    service = new FakerCarrierService();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('assigns a carrier with a tracking number, a driver and a plate', () => {
    const carrier = service.assign();

    expect(carrier.company).toEqual(expect.any(String));
    expect(carrier.trackingNumber).toMatch(/^GU\d{10}$/);
    expect(carrier.driverName.split(' ').length).toBeGreaterThanOrEqual(2);
    expect(carrier.vehiclePlate).toMatch(/^[A-Z]{3}\d{3}$/);
  });

  it('estimates the delivery between one and three days from now', () => {
    const { estimatedDeliveryAt } = service.assign();
    const days = (estimatedDeliveryAt.getTime() - now.getTime()) / dayMs;

    expect(days).toBeGreaterThanOrEqual(1);
    expect(days).toBeLessThanOrEqual(3);
  });
});
