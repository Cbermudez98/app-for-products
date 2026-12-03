import { useState } from "react";
import type { DeliveryStatus } from "../../interfaces/payment.interface";
import {
  useGetTransactionCustomerQuery,
  useGetTransactionDeliveryQuery,
} from "../../redux/apiSlice";
import { isShipping, isTracked } from "../../utils/delivery/tracking";
import { DeliveryTracking } from "../deliveryTracking/Index";
import "./purchaseDetails.css";

const TRACKING_POLLING_MS = 15000;

const DELIVERY_LABELS: Record<DeliveryStatus, string> = {
  PENDING: "Esperando el pago",
  ASSIGNED: "Producto asignado",
  PICKED_UP: "Recogido por la transportadora",
  IN_TRANSIT: "En camino",
  DELIVERED: "Entregado",
  FAILED: "Envío fallido",
  CANCELLED: "Cancelada",
  OUT_OF_STOCK: "Sin stock",
};

export const PurchaseDetails = ({ uuid }: { uuid: string }) => {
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
          <dt>Entrega</dt>
          <dd>{DELIVERY_LABELS[delivery.data.status]}</dd>
          <dd>
            {delivery.data.address}, {delivery.data.city},{" "}
            {delivery.data.department}
          </dd>
          {delivery.data.status === "FAILED" && (
            <dd>
              La transportadora no pudo completar la entrega. Te devolveremos el
              dinero del pedido.
            </dd>
          )}
          {isTracked(delivery.data.status) && (
            <dd>
              <DeliveryTracking delivery={delivery.data} />
            </dd>
          )}
        </div>
      )}
      {buyer.data && (
        <div className="purchase-details__group">
          <dt>Comprador</dt>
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
