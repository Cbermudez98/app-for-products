import type { IFees } from "../../interfaces/payment.interface";
import type { IProduct } from "../../interfaces/products.interface";
import { formatCents } from "../../utils/format/formatPrice";
import { Modal } from "../modal/Index";
import "./paymentSummary.css";

interface IPaymentSummaryProps {
  product: IProduct;
  fees: IFees;
  isPaying: boolean;
  error: string;
  onPay: () => void;
  onClose: () => void;
}

export const PaymentSummary = ({
  product,
  fees,
  isPaying,
  error,
  onPay,
  onClose,
}: IPaymentSummaryProps) => {
  const productAmount = Math.round(product.price * 100);
  const total = productAmount + fees.baseFeeInCents + fees.deliveryFeeInCents;

  return (
    <Modal
      title="Resumen del pago"
      variant="backdrop"
      isLocked={isPaying}
      onClose={onClose}
    >
      <dl className="summary">
        <div className="summary__row">
          <dt>{product.name}</dt>
          <dd>{formatCents(productAmount)}</dd>
        </div>
        <div className="summary__row">
          <dt>Tarifa base</dt>
          <dd>{formatCents(fees.baseFeeInCents)}</dd>
        </div>
        <div className="summary__row">
          <dt>Envío</dt>
          <dd>{formatCents(fees.deliveryFeeInCents)}</dd>
        </div>
        <div className="summary__row summary__row--total">
          <dt>Total</dt>
          <dd>{formatCents(total)}</dd>
        </div>
      </dl>
      {error && (
        <p className="summary__error" role="alert">
          {error}
        </p>
      )}
      <button
        className="button summary__pay"
        type="button"
        onClick={onPay}
        disabled={isPaying}
      >
        {isPaying ? "Procesando..." : `Pagar ${formatCents(total)}`}
      </button>
    </Modal>
  );
};
