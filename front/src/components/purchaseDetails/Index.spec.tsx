import { render, screen } from "@testing-library/react";
import {
  useGetTransactionCustomerQuery,
  useGetTransactionDeliveryQuery,
} from "../../redux/apiSlice";
import { TRANSACTION_UUID } from "../../test/fixtures";
import { PurchaseDetails } from "./Index";

jest.mock("../../redux/apiSlice", () => ({
  useGetTransactionDeliveryQuery: jest.fn(),
  useGetTransactionCustomerQuery: jest.fn(),
}));

describe("PurchaseDetails", () => {
  const useDelivery = jest.mocked(useGetTransactionDeliveryQuery);
  const useBuyer = jest.mocked(useGetTransactionCustomerQuery);

  const delivery = {
    transactionUuid: TRANSACTION_UUID,
    productUuid: "product-1",
    status: "ASSIGNED" as const,
    address: "Calle 1 # 2-3",
    department: "Antioquia",
    city: "Medellín",
    carrier: null,
    events: [
      { status: "ASSIGNED" as const, occurredAt: "2026-12-02T15:00:00.000Z" },
    ],
  };

  const carrier = {
    company: "Envíos Rápidos",
    trackingNumber: "GU0123456789",
    driverName: "Laura Gómez",
    vehiclePlate: "KTM482",
    estimatedDeliveryAt: "2026-12-04T15:00:00.000Z",
  };

  const buyer = {
    firstName: "Ana",
    lastName: "Prueba",
    email: "te***@example.com",
    phone: "******0000",
  };

  const answer = (deliveryData?: object, buyerData?: object) => {
    useDelivery.mockReturnValue({ data: deliveryData } as unknown as ReturnType<
      typeof useGetTransactionDeliveryQuery
    >);
    useBuyer.mockReturnValue({ data: buyerData } as unknown as ReturnType<
      typeof useGetTransactionCustomerQuery
    >);
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("shows nothing until the details arrive", () => {
    answer();

    const { container } = render(<PurchaseDetails uuid={TRANSACTION_UUID} />);

    expect(container).toBeEmptyDOMElement();
    expect(useDelivery).toHaveBeenCalledWith(TRANSACTION_UUID, {
      pollingInterval: 0,
    });
    expect(useBuyer).toHaveBeenCalledWith(TRANSACTION_UUID);
  });

  it("shows the delivery and the buyer", () => {
    answer(delivery, buyer);

    render(<PurchaseDetails uuid={TRANSACTION_UUID} />);

    expect(screen.getAllByText("Producto asignado")).toHaveLength(2);
    expect(
      screen.getByText("Calle 1 # 2-3, Medellín, Antioquia"),
    ).toBeInTheDocument();
    expect(screen.getByText("Ana Prueba")).toBeInTheDocument();
    expect(
      screen.getByText("te***@example.com · ******0000"),
    ).toBeInTheDocument();
  });

  it("follows the shipment while the carrier moves the package", () => {
    answer(
      {
        ...delivery,
        status: "IN_TRANSIT",
        carrier,
        events: [
          ...delivery.events,
          { status: "PICKED_UP", occurredAt: "2026-12-02T15:01:00.000Z" },
          { status: "IN_TRANSIT", occurredAt: "2026-12-02T15:02:00.000Z" },
        ],
      },
      buyer,
    );

    render(<PurchaseDetails uuid={TRANSACTION_UUID} />);

    expect(
      screen.getByRole("list", { name: "Seguimiento del envío" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Envíos Rápidos · Guía GU0123456789", { exact: false }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Entrega estimada: viernes, 4 de diciembre/),
    ).toBeInTheDocument();
    expect(useDelivery).toHaveBeenLastCalledWith(TRANSACTION_UUID, {
      pollingInterval: 15000,
    });
  });

  it("stops following the shipment once it is delivered", () => {
    answer({ ...delivery, status: "DELIVERED", carrier }, buyer);

    render(<PurchaseDetails uuid={TRANSACTION_UUID} />);

    expect(screen.getAllByText("Entregado")).toHaveLength(2);
    expect(screen.queryByText(/Entrega estimada/)).not.toBeInTheDocument();
    expect(useDelivery).toHaveBeenLastCalledWith(TRANSACTION_UUID, {
      pollingInterval: 0,
    });
  });

  it("explains a failed shipment and does not follow it", () => {
    answer({ ...delivery, status: "FAILED", carrier }, buyer);

    render(<PurchaseDetails uuid={TRANSACTION_UUID} />);

    expect(screen.getByText("Envío fallido")).toBeInTheDocument();
    expect(
      screen.getByText(/Te devolveremos el dinero del pedido/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("list", { name: "Seguimiento del envío" }),
    ).not.toBeInTheDocument();
    expect(useDelivery).toHaveBeenLastCalledWith(TRANSACTION_UUID, {
      pollingInterval: 0,
    });
  });

  it("shows the delivery even when the buyer is missing", () => {
    answer({ ...delivery, status: "CANCELLED" });

    render(<PurchaseDetails uuid={TRANSACTION_UUID} />);

    expect(screen.getByText("Cancelada")).toBeInTheDocument();
    expect(screen.queryByText("Comprador")).not.toBeInTheDocument();
  });

  it("shows the buyer even when the delivery is missing", () => {
    answer(undefined, buyer);

    render(<PurchaseDetails uuid={TRANSACTION_UUID} />);

    expect(screen.getByText("Comprador")).toBeInTheDocument();
    expect(screen.queryByText("Entrega")).not.toBeInTheDocument();
  });
});
