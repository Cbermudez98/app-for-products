import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import type { IProduct } from "../../interfaces/products.interface";
import { closeCheckout, openCheckout } from "../../redux/checkoutSlice";
import type { RootState } from "../../redux/store";
import { formatPrice } from "../../utils/format/formatPrice";
import { CheckoutModal } from "../checkoutModal/Index";
import "./productInfo.css";

export const ProductInfo = ({ product }: { product: IProduct }) => {
  const dispatch = useDispatch();
  const isCheckoutOpen = useSelector(
    (state: RootState) =>
      state.checkout.productUuid === product.uuid && product.stock > 0,
  );
  return (
    <main className="product-info">
      <Link className="product-info__back" to="/">
        ← Volver a los productos
      </Link>
      <article className="product-info__content">
        <img
          className="product-info__image"
          src={product.image}
          alt={product.name}
        />
        <div className="product-info__body">
          <h1 className="product-info__title">{product.name}</h1>
          <p className="product-info__price">{formatPrice(product.price)}</p>
          <p className="product-info__description">{product.description}</p>
          <p className="product-info__stock">Disponibles: {product.stock}</p>
          <button
            className="button"
            type="button"
            disabled={product.stock < 1}
            onClick={() => dispatch(openCheckout(product.uuid))}
          >
            {product.stock < 1 ? "Agotado" : "Pagar con tarjeta de crédito"}
          </button>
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
