import { useEffect, useState } from "react";
import { useStore } from "react-redux";
import { useNavigate } from "react-router";
import type { RootState } from "../../redux/store";

export const RecoverPayment = () => {
  const navigate = useNavigate();
  const store = useStore<RootState>();
  const [uuid] = useState(() => store.getState().checkout.transactionUuid);

  useEffect(() => {
    if (uuid) navigate(`/transactions/${uuid}`, { replace: true });
  }, [uuid, navigate]);

  return null;
};
