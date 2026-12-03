import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { apiSlice, useGetTransactionQuery } from "../../redux/apiSlice";
import { finishPayment } from "../../redux/checkoutSlice";
import { clearCustomer } from "../../redux/customerSlice";
import { removeTransaction } from "../../redux/historySlice";
import type { RootState } from "../../redux/store";
import { showToast } from "../../redux/toastSlice";
import {
  getPaymentResult,
  isNotFoundError,
} from "../../utils/payment/paymentResult";
import { useTranslation } from "../../i18n/useTranslation";

const POLLING_MS = 3000;
const NOT_FOUND_MS = 15000;

const TrackedPayment = ({ uuid }: { uuid: string }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [hasWaited, setHasWaited] = useState(false);
  const { data, error } = useGetTransactionQuery(uuid, {
    pollingInterval: POLLING_MS,
    skipPollingIfUnfocused: false,
  });

  const result = data ? getPaymentResult(data) : null;
  const isMissing = !data && isNotFoundError(error) && hasWaited;

  useEffect(() => {
    const timer = setTimeout(() => setHasWaited(true), NOT_FOUND_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!result && !isMissing) return;

    dispatch(finishPayment());
    dispatch(apiSlice.util.invalidateTags(["Product"]));
    if (isMissing) {
      dispatch(removeTransaction(uuid));
      dispatch(
        showToast({
          message: t("payment.notProcessed"),
          variant: "error",
        }),
      );
      return;
    }
    if (data?.status === "APPROVED") dispatch(clearCustomer());
    dispatch(
      showToast({
        message: result ? t(result.toast) : "",
        variant: result?.variant === "error" ? "error" : "success",
        link: { label: t("payment.viewDetail"), to: `/transactions/${uuid}` },
      }),
    );
  }, [result, isMissing, data?.status, uuid, dispatch, t]);

  return null;
};

export const PaymentTracker = () => {
  const uuid = useSelector(
    (state: RootState) => state.checkout.transactionUuid,
  );
  return uuid ? <TrackedPayment key={uuid} uuid={uuid} /> : null;
};
