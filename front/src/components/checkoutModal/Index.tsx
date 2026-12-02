import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import type { ICustomer } from "../../interfaces/customer.interface";
import type { ICard } from "../../interfaces/payment.interface";
import type { IProduct } from "../../interfaces/products.interface";
import {
  apiSlice,
  useCreateTransactionMutation,
  useGetAcceptanceQuery,
  useGetFeesQuery,
  useLazyGetEncryptionKeyQuery,
} from "../../redux/apiSlice";
import {
  closeCheckout,
  finishPayment,
  startPayment,
} from "../../redux/checkoutSlice";
import { addTransaction, removeTransaction } from "../../redux/historySlice";
import { hideToast, showToast } from "../../redux/toastSlice";
import { tokenizeCard } from "../../utils/payment/tokenizeCard";
import { CheckoutForm } from "../checkoutForm/Index";
import { Loader } from "../loader/Index";
import { Modal } from "../modal/Index";
import { PaymentSummary } from "../paymentSummary/Index";
import { StatusMessage } from "../statusMessage/Index";

const LEAVE_MS = 600;

interface ICheckoutModalProps {
  product: IProduct;
  onClose: () => void;
}

interface ICheckoutData {
  uuid: string;
  customer: ICustomer;
  card: ICard;
}

export const CheckoutModal = ({ product, onClose }: ICheckoutModalProps) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const acceptance = useGetAcceptanceQuery();
  const fees = useGetFeesQuery();
  const [getEncryptionKey] = useLazyGetEncryptionKeyQuery();
  const [createTransaction] = useCreateTransactionMutation();
  const [checkout, setCheckout] = useState<ICheckoutData | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState("");

  const closeSummary = () => {
    setCheckout(null);
    setError("");
  };

  const goToResult = async (uuid: string) => {
    setCheckout(null);
    setIsLeaving(true);
    await new Promise((resolve) => setTimeout(resolve, LEAVE_MS));
    dispatch(hideToast());
    dispatch(closeCheckout());
    dispatch(apiSlice.util.invalidateTags(["Product"]));
    navigate(`/transactions/${uuid}`);
  };

  const handlePay = async () => {
    if (!checkout || !acceptance.data || isPaying) return;
    const { uuid, customer, card } = checkout;
    setError("");
    setIsPaying(true);
    dispatch(
      showToast({
        message: "Estamos procesando tu pago. Esto puede tardar unos segundos.",
        variant: "info",
        isPersistent: true,
      }),
    );

    let cardToken: string;
    try {
      const { publicKey } = await getEncryptionKey().unwrap();
      cardToken = await tokenizeCard(card, publicKey);
    } catch {
      dispatch(hideToast());
      setError("No pudimos validar la tarjeta. No se hizo ningún cobro.");
      setIsPaying(false);
      return;
    }

    dispatch(startPayment(uuid));
    dispatch(addTransaction(uuid));
    try {
      await createTransaction({
        uuid,
        productUuid: product.uuid,
        cardToken,
        termsToken: acceptance.data.terms.token,
        personalDataToken: acceptance.data.personalData.token,
        customer: {
          firstName: customer.firstName,
          lastName: customer.lastName,
          email: customer.email,
          phone: customer.phone,
        },
        delivery: {
          address: customer.address,
          department: customer.department,
          city: customer.city,
        },
      }).unwrap();
    } catch (paymentError) {
      const status = (paymentError as { status?: number | string }).status;
      if (typeof status === "number" && status < 500) {
        dispatch(finishPayment());
        dispatch(removeTransaction(uuid));
        dispatch(hideToast());
        setError(
          status === 409
            ? "El producto se agotó. No se hizo ningún cobro."
            : "Revisa tus datos. No se hizo ningún cobro.",
        );
        setIsPaying(false);
        return;
      }
    }
    await goToResult(uuid);
  };

  return (
    <Modal
      title={product.name}
      onClose={onClose}
      isLocked={isPaying || isLeaving}
    >
      {acceptance.isLoading || fees.isLoading ? (
        <Loader message="Preparando el pago..." />
      ) : !acceptance.data || !fees.data ? (
        <StatusMessage
          variant="error"
          title="No pudimos preparar el pago"
          message="Ocurrió un problema. Inténtalo de nuevo."
          onRetry={() => {
            if (!acceptance.data) acceptance.refetch();
            if (!fees.data) fees.refetch();
          }}
          isRetrying={acceptance.isFetching || fees.isFetching}
        />
      ) : (
        <>
          <CheckoutForm
            acceptance={acceptance.data}
            isLeaving={isLeaving}
            onContinue={(customer, card) =>
              setCheckout({ uuid: crypto.randomUUID(), customer, card })
            }
          />
          {checkout && (
            <PaymentSummary
              product={product}
              fees={fees.data}
              isPaying={isPaying}
              error={error}
              onPay={handlePay}
              onClose={closeSummary}
            />
          )}
        </>
      )}
    </Modal>
  );
};
