import type { IFees } from "../../interfaces/payment.interface";
import type { IProduct } from "../../interfaces/products.interface";
import { Button } from "../button/Index";
import { formatCents } from "../../utils/format/formatPrice";
import { Modal } from "../modal/Index";
import { useTranslation } from "../../i18n/useTranslation";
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
  const { t, locale } = useTranslation();
  const productAmount = Math.round(product.price * 100);
  const total = productAmount + fees.baseFeeInCents + fees.deliveryFeeInCents;

  return (
    <Modal
      title={t("summary.title")}
      variant="backdrop"
      isLocked={isPaying}
      onClose={onClose}
    >
      <dl className="summary">
        <div className="summary__row">
          <dt>{product.name}</dt>
          <dd>{formatCents(productAmount, locale)}</dd>
        </div>
        <div className="summary__row">
          <dt>{t("summary.baseFee")}</dt>
          <dd>{formatCents(fees.baseFeeInCents, locale)}</dd>
        </div>
        <div className="summary__row">
          <dt>{t("summary.delivery")}</dt>
          <dd>{formatCents(fees.deliveryFeeInCents, locale)}</dd>
        </div>
        <div className="summary__row summary__row--total">
          <dt>{t("summary.total")}</dt>
          <dd>{formatCents(total, locale)}</dd>
        </div>
      </dl>
      {error && (
        <p className="summary__error" role="alert">
          {error}
        </p>
      )}
      <Button isFullWidth onClick={onPay} disabled={isPaying}>
        {isPaying
          ? t("summary.processing")
          : t("summary.pay", { amount: formatCents(total, locale) })}
      </Button>
    </Modal>
  );
};
