import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router";
import type { IProduct } from "../../interfaces/products.interface";
import { closeCheckout, openCheckout } from "../../redux/checkoutSlice";
import type { RootState } from "../../redux/store";
import { Button } from "../button/Index";
import { formatPrice } from "../../utils/format/formatPrice";
import { CheckoutModal } from "../checkoutModal/Index";
import { useTranslation } from "../../i18n/useTranslation";
import "./productInfo.css";

export const ProductInfo = ({ product }: { product: IProduct }) => {
  const { t, locale } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const pendingPayment = useSelector(
    (state: RootState) => state.checkout.transactionUuid,
  );
  const isCheckoutOpen = useSelector(
    (state: RootState) =>
      state.checkout.productUuid === product.uuid && product.available > 0,
  );
  return (
    <main className="product-info">
      <Link className="product-info__back" to="/">
        {t("product.back")}
      </Link>
      <article className="product-info__content">
        <img
          className="product-info__image"
          src={product.image}
          alt={product.name}
          width={600}
          height={600}
          fetchPriority="high"
          decoding="async"
        />
        <div className="product-info__body">
          <h1 className="product-info__title">{product.name}</h1>
          <p className="product-info__price">
            {formatPrice(product.price, locale)}
          </p>
          <p className="product-info__description">{product.description}</p>
          <p className="product-info__stock">
            {t("product.available", { count: product.available })}
          </p>
          {pendingPayment && !isCheckoutOpen ? (
            <Button onClick={() => navigate(`/transactions/${pendingPayment}`)}>
              {t("product.viewPending")}
            </Button>
          ) : (
            <Button
              disabled={product.available < 1}
              onClick={() => dispatch(openCheckout(product.uuid))}
            >
              {product.available < 1
                ? t("product.soldOut")
                : t("product.payWithCard")}
            </Button>
          )}
          {pendingPayment && !isCheckoutOpen && (
            <p className="product-info__notice">{t("product.waitPending")}</p>
          )}
        </div>
      </article>
      {isCheckoutOpen && (
        <CheckoutModal
          product={product}
          onClose={() => dispatch(closeCheckout())}
        />
      )}
    </main>
  );
};
