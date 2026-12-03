import { useState } from "react";
import {
  useGetTransactionCustomerQuery,
  useGetTransactionDeliveryQuery,
} from "../../redux/apiSlice";
import { isShipping, isTracked } from "../../utils/delivery/tracking";
import { DeliveryTracking } from "../deliveryTracking/Index";
import { useTranslation } from "../../i18n/useTranslation";
import "./purchaseDetails.css";

const TRACKING_POLLING_MS = 15000;

export const PurchaseDetails = ({ uuid }: { uuid: string }) => {
  const { t } = useTranslation();
  const [isFollowing, setIsFollowing] = useState(false);
  const delivery = useGetTransactionDeliveryQuery(uuid, {
    pollingInterval: isFollowing ? TRACKING_POLLING_MS : 0,
  });
  const buyer = useGetTransactionCustomerQuery(uuid);

  const status = delivery.data?.status;
  const shipping = Boolean(status && isShipping(status));
  if (shipping !== isFollowing) setIsFollowing(shipping);

  if (!delivery.data && !buyer.data) return null;

  return (
    <dl className="purchase-details">
      {delivery.data && (
        <div className="purchase-details__group">
          <dt>{t("purchase.delivery")}</dt>
          <dd>{t(`delivery.status.${delivery.data.status}`)}</dd>
          <dd>
            {delivery.data.address}, {delivery.data.city},{" "}
            {delivery.data.department}
          </dd>
          {delivery.data.status === "FAILED" && <dd>{t("purchase.failed")}</dd>}
          {isTracked(delivery.data.status) && (
            <dd>
              <DeliveryTracking delivery={delivery.data} />
            </dd>
          )}
        </div>
      )}
      {buyer.data && (
        <div className="purchase-details__group">
          <dt>{t("purchase.buyer")}</dt>
          <dd>
            {buyer.data.firstName} {buyer.data.lastName}
          </dd>
          <dd>
            {buyer.data.email} · {buyer.data.phone}
          </dd>
        </div>
      )}
    </dl>
  );
};
