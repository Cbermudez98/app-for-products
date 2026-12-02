import { useEffect, useState } from "react";
import { useDispatch, useStore } from "react-redux";
import { useNavigate, useParams } from "react-router";
import { Loader } from "../../components/loader/Index";
import { StatusMessage } from "../../components/statusMessage/Index";
import type {
  ITransaction,
  PaymentStatus,
} from "../../interfaces/payment.interface";
import { closeCheckout } from "../../redux/checkoutSlice";
import { clearCustomer } from "../../redux/customerSlice";
import type { RootState } from "../../redux/store";
import { removeTransaction } from "../../redux/historySlice";
import { hideToast, showToast } from "../../redux/toastSlice";
import { apiSlice, useGetTransactionQuery } from "../../redux/apiSlice";
import { formatCents } from "../../utils/format/formatPrice";

const POLLING_MS = 3000;
const REDIRECT_MS = 8000;
const NOT_FOUND_MS = 15000;
const SLOW_MS = 30000;

interface IResult {
  title: string;
  message: string;
  variant: "info" | "error";
  toast: string;
}

const RESULTS: Record<Exclude<PaymentStatus, "PENDING">, IResult> = {
  APPROVED: {
    title: "¡Pago aprobado!",
    message: "Tu producto quedó asignado y va en camino.",
    variant: "info",
    toast: "Pago aprobado",
  },
  DECLINED: {
    title: "Pago rechazado",
    message: "Tu banco rechazó el pago. Intenta con otra tarjeta.",
    variant: "error",
    toast: "Pago rechazado",
  },
  VOIDED: {
    title: "Pago anulado",
    message: "El pago fue anulado.",
    variant: "info",
    toast: "Pago anulado",
  },
  ERROR: {
    title: "Error en el pago",
    message: "El pago no se pudo procesar. Inténtalo de nuevo.",
    variant: "error",
    toast: "El pago no se pudo procesar",
  },
};

const getResult = ({
  status,
  deliveryStatus,
}: ITransaction): IResult | null => {
  if (status === "PENDING") return null;
  if (deliveryStatus === "OUT_OF_STOCK")
    return {
      ...RESULTS.APPROVED,
      message: "Recibimos tu pago, pero el producto se agotó. Contáctanos.",
    };
  return RESULTS[status];
};

export const TransactionResult = () => {
  const { uuid } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const store = useStore<RootState>();
  const [isFinal, setIsFinal] = useState(false);
  const [hasWaited, setHasWaited] = useState(false);
  const [isMissing, setIsMissing] = useState(false);
  const [isSlow, setIsSlow] = useState(false);
  const [isCurrentPayment] = useState(
    () => store.getState().checkout.transactionUuid === uuid,
  );
  const { data, isLoading, isFetching, error, refetch } =
    useGetTransactionQuery(String(uuid), {
      skip: !uuid,
      pollingInterval: isFinal || isMissing ? 0 : POLLING_MS,
      refetchOnMountOrArgChange: true,
    });

  const result = data ? getResult(data) : null;
  if (!isFinal && result) setIsFinal(true);

  const isNotFound =
    !data && !!error && "status" in error && error.status === 404;
  if (!isMissing && isNotFound && hasWaited) setIsMissing(true);

  useEffect(() => {
    const waited = setTimeout(() => setHasWaited(true), NOT_FOUND_MS);
    const slow = setTimeout(() => setIsSlow(true), SLOW_MS);
    return () => {
      clearTimeout(waited);
      clearTimeout(slow);
    };
  }, []);

  const toastMessage = isMissing
    ? "El pago no se procesó"
    : (result?.toast ?? null);
  const toastVariant =
    isMissing || result?.variant === "error" ? "error" : "success";
  useEffect(() => {
    if (!toastMessage || !isCurrentPayment) return;
    dispatch(showToast({ message: toastMessage, variant: toastVariant }));
  }, [toastMessage, toastVariant, isCurrentPayment, dispatch]);

  useEffect(() => () => void dispatch(hideToast()), [dispatch]);

  const isApproved = data?.status === "APPROVED";
  useEffect(() => {
    if (!isFinal && !isMissing) return;
    if (isMissing && uuid) dispatch(removeTransaction(uuid));
    if (!isCurrentPayment) return;
    dispatch(closeCheckout());
    if (isApproved) dispatch(clearCustomer());
  }, [isFinal, isMissing, isApproved, isCurrentPayment, uuid, dispatch]);

  const productUuid = data?.productUuid;
  useEffect(() => {
    if (!isFinal || !productUuid) return;
    dispatch(apiSlice.util.invalidateTags(["Product"]));
    if (!isCurrentPayment) return;
    const timer = setTimeout(
      () => navigate(`/products/${productUuid}`, { replace: true }),
      REDIRECT_MS,
    );
    return () => clearTimeout(timer);
  }, [isFinal, productUuid, isCurrentPayment, dispatch, navigate]);

  if (isLoading) return <Loader message="Consultando el pago..." />;
  if (isMissing)
    return (
      <StatusMessage
        variant="error"
        title="El pago no se procesó"
        message="No llegó a registrarse, así que no se hizo ningún cobro. Puedes intentarlo de nuevo."
        showBackLink
      />
    );
  if ((isNotFound || data?.status === "PENDING") && isSlow)
    return (
      <StatusMessage
        title="Tu pago sigue en proceso"
        message="La pasarela de pagos está tardando más de lo normal. Puedes esperar aquí o salir: el resultado te aparecerá al volver y no se hará ningún cobro doble."
        showBackLink
        backTo={data ? `/products/${data.productUuid}` : "/"}
        backLabel={data ? "Volver al producto" : "Volver a los productos"}
      />
    );
  if (isNotFound) return <Loader message="Estamos confirmando tu pago..." />;
  if (!data)
    return (
      <StatusMessage
        variant="error"
        title="No pudimos consultar el pago"
        message="Esto no significa que el pago haya fallado. Consulta de nuevo."
        onRetry={error ? refetch : undefined}
        isRetrying={isFetching}
        showBackLink
      />
    );
  if (!result) return <Loader message="Estamos confirmando tu pago..." />;

  return (
    <StatusMessage
      variant={result.variant}
      title={result.title}
      message={`${result.message} Total: ${formatCents(data.totalInCents)}. Transacción: ${data.uuid}.${isCurrentPayment ? " En unos segundos volverás al producto." : ""}`}
      showBackLink
      backTo={`/products/${data.productUuid}`}
      backLabel="Volver al producto"
    />
  );
};
