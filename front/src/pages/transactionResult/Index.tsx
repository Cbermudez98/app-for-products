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
import { useTranslation } from "../../i18n/useTranslation";

const POLLING_MS = 3000;
const REDIRECT_MS = 8000;
const NOT_FOUND_MS = 15000;
const SLOW_MS = 90000;

export const TransactionResult = () => {
  const { t, locale } = useTranslation();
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

  if (isLoading) return <Loader message={t("result.checking")} />;
  if (isMissing)
    return (
      <StatusMessage
        variant="error"
        title={t("result.missingTitle")}
        message={t("result.missingMessage")}
        showBackLink
      />
    );
  if ((isNotFound || data?.status === "PENDING") && isSlow)
    return (
      <StatusMessage
        title={t("result.slowTitle")}
        message={t("result.slowMessage")}
        showBackLink
        backTo={data ? `/products/${data.productUuid}` : "/"}
        backLabel={
          data ? t("common.backToProduct") : t("common.backToProducts")
        }
      />
    );
  const keepShopping = <Link to="/">{t("common.keepShopping")}</Link>;
  if (isNotFound)
    return <Loader message={t("result.confirming")}>{keepShopping}</Loader>;
  if (!data)
    return (
      <StatusMessage
        variant="error"
        title={t("result.queryErrorTitle")}
        message={t("result.queryErrorMessage")}
        onRetry={error ? refetch : undefined}
        isRetrying={isFetching}
        showBackLink
      />
    );
  if (!result)
    return <Loader message={t("result.confirming")}>{keepShopping}</Loader>;

  return (
    <StatusMessage
      variant={result.variant}
      title={t(result.title)}
      message={[
        t(result.message),
        t("result.summary", {
          total: formatCents(data.totalInCents, locale),
          uuid: data.uuid,
        }),
        ...(isCurrentPayment ? [t("result.redirect")] : []),
      ].join(" ")}
      showBackLink
      backTo={`/products/${data.productUuid}`}
      backLabel={t("common.backToProduct")}
    >
      <PurchaseDetails uuid={data.uuid} />
    </StatusMessage>
  );
};
