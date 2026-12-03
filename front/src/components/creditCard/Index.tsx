import { useEffect, useRef } from "react";
import type { CardBrand } from "../../utils/payment/cardNumber";
import { useTranslation } from "../../i18n/useTranslation";
import "./creditCard.css";

interface ICreditCardProps {
  number: string;
  holder: string;
  expiry: string;
  brand: CardBrand;
  isLeaving: boolean;
}

export const CreditCard = ({
  number,
  holder,
  expiry,
  brand,
  isLeaving,
}: ICreditCardProps) => {
  const { t } = useTranslation();
  const cardRef = useRef<HTMLDivElement>(null);
  const previousBrand = useRef(brand);

  useEffect(() => {
    if (previousBrand.current === brand) return;
    previousBrand.current = brand;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    cardRef.current?.animate(
      [
        { transform: "scale(0.95) rotateY(90deg)" },
        { transform: "scale(1) rotateY(0)" },
      ],
      { duration: 900, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
    );
  }, [brand]);

  return (
    <div
      className={`credit-card ${isLeaving ? "credit-card--leaving" : ""}`}
      aria-hidden="true"
    >
      <div
        ref={cardRef}
        className={`credit-card__face credit-card__face--${brand}`}
      >
        <div className="credit-card__row">
          <span className="credit-card__label">{t("card.label")}</span>
          <BrandLogo brand={brand} />
        </div>
        <div>
          <p className="credit-card__holder">
            {holder || t("card.holderPlaceholder")}
          </p>
          <div className="credit-card__row">
            <span className="credit-card__number">
              {number || "XXXX XXXX XXXX XXXX"}
            </span>
            <span className="credit-card__expiry">
              {expiry || t("checkout.expiryPlaceholder")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const BrandLogo = ({ brand }: { brand: CardBrand }) => {
  if (brand === "visa") return <span className="credit-card__visa">VISA</span>;
  if (brand === "mastercard")
    return (
      <span className="credit-card__mastercard">
        <span />
        <span />
      </span>
    );
  return null;
};
