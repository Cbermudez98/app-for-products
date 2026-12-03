import type { IDeliveryDetail } from "../../interfaces/delivery.interface";
import { TRACKING_STEPS } from "../../utils/delivery/tracking";
import { formatDate, formatDateTime } from "../../utils/format/formatDate";
import "./deliveryTracking.css";

export const DeliveryTracking = ({
  delivery,
}: {
  delivery: IDeliveryDetail;
}) => {
  const current = TRACKING_STEPS.findIndex(
    (step) => step.status === delivery.status,
  );
  const { carrier } = delivery;

  return (
    <div className="delivery-tracking">
      <ol
        className="delivery-tracking__steps"
        aria-label="Seguimiento del envío"
      >
        {TRACKING_STEPS.map((step, index) => {
          const event = delivery.events.find(
            ({ status }) => status === step.status,
          );
          const state =
            index < current ? "done" : index === current ? "current" : "next";
          return (
            <li
              key={step.status}
              className={`delivery-tracking__step delivery-tracking__step--${state}`}
              aria-current={state === "current" ? "step" : undefined}
            >
              <span className="delivery-tracking__label">{step.label}</span>
              {event && index <= current && (
                <time
                  className="delivery-tracking__time"
                  dateTime={event.occurredAt}
                >
                  {formatDateTime(event.occurredAt)}
                </time>
              )}
            </li>
          );
        })}
      </ol>
      {carrier && (
        <p className="delivery-tracking__carrier">
          {carrier.company} · Guía {carrier.trackingNumber}
          <br />
          Conductor: {carrier.driverName} ({carrier.vehiclePlate})
          {delivery.status !== "DELIVERED" && (
            <>
              <br />
              Entrega estimada: {formatDate(carrier.estimatedDeliveryAt)}
            </>
          )}
        </p>
      )}
    </div>
  );
};
