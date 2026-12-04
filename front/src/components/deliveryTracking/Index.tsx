import type { IDeliveryDetail } from "../../interfaces/delivery.interface";
import { TRACKING_STEPS } from "../../utils/delivery/tracking";
import { formatDate, formatDateTime } from "../../utils/format/formatDate";
import { useTranslation } from "../../i18n/useTranslation";
import "./deliveryTracking.css";

export const DeliveryTracking = ({
  delivery,
}: {
  delivery: IDeliveryDetail;
}) => {
  const { t, locale } = useTranslation();
  const current = TRACKING_STEPS.indexOf(delivery.status);
  const { carrier } = delivery;
  const isOnTheWay = delivery.status !== "DELIVERED";

  return (
    <div className="delivery-tracking">
      <ol className="delivery-tracking__steps" aria-label={t("tracking.label")}>
        {TRACKING_STEPS.map((step, index) => {
          const event = delivery.events.find(({ status }) => status === step);
          const state =
            index < current ? "done" : index === current ? "current" : "next";
          return (
            <li
              key={step}
              className={`delivery-tracking__step delivery-tracking__step--${state}`}
              aria-current={state === "current" ? "step" : undefined}
            >
              <span className="delivery-tracking__label">
                {t(`delivery.status.${step}`)}
              </span>
              {event && index <= current && (
                <time
                  className="delivery-tracking__time"
                  dateTime={event.occurredAt}
                >
                  {formatDateTime(event.occurredAt, locale)}
                </time>
              )}
            </li>
          );
        })}
      </ol>
      {carrier && (
        <p className="delivery-tracking__carrier">
          {t("tracking.carrier", {
            company: carrier.company,
            trackingNumber: carrier.trackingNumber,
          })}
          <br />
          {t("tracking.driver", {
            name: carrier.driverName,
            plate: carrier.vehiclePlate,
          })}
          {isOnTheWay && (
            <>
              <br />
              {t("tracking.estimated", {
                date: formatDate(carrier.estimatedDeliveryAt, locale),
              })}
            </>
          )}
        </p>
      )}
      {isOnTheWay && (
        <p className="delivery-tracking__note">{t("tracking.simulation")}</p>
      )}
    </div>
  );
};
