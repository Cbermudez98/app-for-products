import type { DeliveryStatus } from "../../interfaces/payment.interface";
import {
  useGetTransactionCustomerQuery,
  useGetTransactionDeliveryQuery,
} from "../../redux/apiSlice";
import "./purchaseDetails.css";

const DELIVERY_LABELS: Record<DeliveryStatus, string> = {
  PENDING: "Esperando el pago",
  ASSIGNED: "Producto asignado",
  CANCELLED: "Cancelada",
  OUT_OF_STOCK: "Sin stock",
};

export const PurchaseDetails = ({ uuid }: { uuid: string }) => {
  const delivery = useGetTransactionDeliveryQuery(uuid);
  const buyer = useGetTransactionCustomerQuery(uuid);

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
