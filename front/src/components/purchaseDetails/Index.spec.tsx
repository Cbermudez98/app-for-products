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
    expect(useDelivery).toHaveBeenCalledWith(TRANSACTION_UUID);
    expect(useBuyer).toHaveBeenCalledWith(TRANSACTION_UUID);
  });

  it("shows the delivery and the buyer", () => {
    answer(delivery, buyer);

    render(<PurchaseDetails uuid={TRANSACTION_UUID} />);

    expect(screen.getByText("Producto asignado")).toBeInTheDocument();
    expect(
      screen.getByText("Calle 1 # 2-3, Medellín, Antioquia"),
    ).toBeInTheDocument();
    expect(screen.getByText("Ana Prueba")).toBeInTheDocument();
    expect(
      screen.getByText("te***@example.com · ******0000"),
    ).toBeInTheDocument();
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
