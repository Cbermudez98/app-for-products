import { render, screen } from "@testing-library/react";
import type { IDeliveryDetail } from "../../interfaces/delivery.interface";
import { TRANSACTION_UUID } from "../../test/fixtures";
import { DeliveryTracking } from "./Index";

describe("DeliveryTracking", () => {
  const delivery: IDeliveryDetail = {
    transactionUuid: TRANSACTION_UUID,
    productUuid: "product-1",
    status: "PICKED_UP",
    address: "Calle 1 # 2-3",
    department: "Antioquia",
    city: "Medellín",
    carrier: {
      company: "Envíos Rápidos",
      trackingNumber: "GU0123456789",
      driverName: "Laura Gómez",
      vehiclePlate: "KTM482",
      estimatedDeliveryAt: "2026-12-04T15:00:00.000Z",
    },
    events: [
      { status: "PENDING", occurredAt: "2026-12-02T14:59:00.000Z" },
      { status: "ASSIGNED", occurredAt: "2026-12-02T15:00:00.000Z" },
      { status: "PICKED_UP", occurredAt: "2026-12-02T15:01:00.000Z" },
    ],
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("marks the steps already done, the current one and the next ones", () => {
    render(<DeliveryTracking delivery={delivery} />);

    const steps = screen.getAllByRole("listitem");
    expect(steps).toHaveLength(4);
    expect(steps[0]).toHaveClass("delivery-tracking__step--done");
    expect(steps[1]).toHaveClass("delivery-tracking__step--current");
    expect(steps[1]).toHaveAttribute("aria-current", "step");
    expect(steps[2]).toHaveClass("delivery-tracking__step--next");
    expect(steps[3]).toHaveClass("delivery-tracking__step--next");
  });

  it("shows when each reached step happened", () => {
    render(<DeliveryTracking delivery={delivery} />);

    const times = screen
      .getAllByRole("listitem")
      .map((step) => step.querySelector("time")?.getAttribute("dateTime"));
    expect(times).toEqual([
      "2026-12-02T15:00:00.000Z",
      "2026-12-02T15:01:00.000Z",
      undefined,
      undefined,
    ]);
  });

  it("shows the carrier, the driver and the estimated date", () => {
    render(<DeliveryTracking delivery={delivery} />);

    expect(
      screen.getByText(/Envíos Rápidos · Guía GU0123456789/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Conductor: Laura Gómez \(KTM482\)/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Entrega estimada: viernes, 4 de diciembre/),
    ).toBeInTheDocument();
  });

  it("hides the carrier until the package is picked up", () => {
    render(
      <DeliveryTracking
        delivery={{ ...delivery, status: "ASSIGNED", carrier: null }}
      />,
    );

    expect(screen.queryByText(/Guía/)).not.toBeInTheDocument();
  });

  it("explains that the shipment moves one status per minute", () => {
    render(<DeliveryTracking delivery={delivery} />);

    expect(
      screen.getByText(
        "Este envío es una simulación: pasa de un estado al siguiente cada minuto.",
      ),
    ).toBeInTheDocument();
  });

  it("hides the explanation once the package is delivered", () => {
    render(
      <DeliveryTracking delivery={{ ...delivery, status: "DELIVERED" }} />,
    );

    expect(screen.queryByText(/simulación/)).not.toBeInTheDocument();
  });
});
