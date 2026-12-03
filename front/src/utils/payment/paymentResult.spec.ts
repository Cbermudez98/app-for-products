import { transaction } from "../../test/fixtures";
import { getPaymentResult, isNotFoundError } from "./paymentResult";

describe("paymentResult", () => {
  it("has no result while the payment is pending", () => {
    expect(getPaymentResult(transaction)).toBeNull();
  });

  it("describes an approved payment", () => {
    const result = getPaymentResult({
      ...transaction,
      status: "APPROVED",
      deliveryStatus: "ASSIGNED",
    });

    expect(result).toEqual({
      title: "payment.APPROVED.title",
      message: "payment.APPROVED.message",
      variant: "info",
      toast: "payment.APPROVED.toast",
    });
  });

  it("warns when the payment was approved but the product ran out", () => {
    const result = getPaymentResult({
      ...transaction,
      status: "APPROVED",
      deliveryStatus: "OUT_OF_STOCK",
    });

    expect(result?.message).toBe("payment.outOfStock");
  });

  it("marks a declined payment as an error", () => {
    const result = getPaymentResult({ ...transaction, status: "DECLINED" });

    expect(result?.variant).toBe("error");
    expect(result?.title).toBe("payment.DECLINED.title");
  });

  it("recognizes a not found response", () => {
    expect(isNotFoundError({ status: 404 })).toBe(true);
    expect(isNotFoundError({ status: 500 })).toBe(false);
    expect(isNotFoundError(null)).toBe(false);
    expect(isNotFoundError("404")).toBe(false);
  });
});
