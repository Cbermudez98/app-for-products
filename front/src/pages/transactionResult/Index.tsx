import { useEffect, useState } from "react";
import { useDispatch, useStore } from "react-redux";
import { Link, useNavigate, useParams } from "react-router";
import { Loader } from "../../components/loader/Index";
import { PurchaseDetails } from "../../components/purchaseDetails/Index";
import { StatusMessage } from "../../components/statusMessage/Index";
import type { RootState } from "../../redux/store";
import { removeTransaction } from "../../redux/historySlice";
import { useGetTransactionQuery } from "../../redux/apiSlice";
import { formatCents } from "../../utils/format/formatPrice";
import {
  getPaymentResult,
  isNotFoundError,
} from "../../utils/payment/paymentResult";

const POLLING_MS = 3000;
const REDIRECT_MS = 8000;
const NOT_FOUND_MS = 15000;
const SLOW_MS = 90000;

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

  const result = data ? getPaymentResult(data) : null;
  if (!isFinal && result) setIsFinal(true);

  const isNotFound = !data && isNotFoundError(error);
  if (!isMissing && isNotFound && hasWaited) setIsMissing(true);

  useEffect(() => {
    const waited = setTimeout(() => setHasWaited(true), NOT_FOUND_MS);
    const slow = setTimeout(() => setIsSlow(true), SLOW_MS);
    return () => {
      clearTimeout(waited);
      clearTimeout(slow);
    };
  }, []);

  useEffect(() => {
    if (isMissing && uuid) dispatch(removeTransaction(uuid));
  }, [isMissing, uuid, dispatch]);

  const productUuid = data?.productUuid;
  useEffect(() => {
    if (!isFinal || !productUuid || !isCurrentPayment) return;
    const timer = setTimeout(
      () => navigate(`/products/${productUuid}`, { replace: true }),
      REDIRECT_MS,
    );
    return () => clearTimeout(timer);
  }, [isFinal, productUuid, isCurrentPayment, navigate]);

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
  const keepShopping = <Link to="/">Seguir comprando</Link>;
  if (isNotFound)
    return (
      <Loader message="Estamos confirmando tu pago...">{keepShopping}</Loader>
    );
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
  if (!result)
    return (
      <Loader message="Estamos confirmando tu pago...">{keepShopping}</Loader>
    );

  return (
    <StatusMessage
      variant={result.variant}
      title={result.title}
      message={`${result.message} Total: ${formatCents(data.totalInCents)}. Transacción: ${data.uuid}.${isCurrentPayment ? " En unos segundos volverás al producto." : ""}`}
      showBackLink
      backTo={`/products/${data.productUuid}`}
      backLabel="Volver al producto"
    >
      <PurchaseDetails uuid={data.uuid} />
    </StatusMessage>
  );
};
