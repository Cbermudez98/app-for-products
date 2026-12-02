import { Link } from "react-router";
import type { IProduct } from "../../interfaces/products.interface";
import { formatPrice } from "../../utils/format/formatPrice";
import "./card.css";

interface ICardProps {
  product: IProduct;
  isPriority?: boolean;
}

export const Card = ({ product, isPriority = false }: ICardProps) => {
  return (
    <article className="card">
      <Link className="card__link" to={`/products/${product.uuid}`}>
        <img
          className="card__image"
          src={product.image}
          alt={product.name}
          width={600}
          height={600}
          loading={isPriority ? "eager" : "lazy"}
          decoding="async"
        />
        <div className="card__body">
          <h3 className="card__title">{product.name}</h3>
          <p className="card__description">{product.description}</p>
          <p className="card__price">{formatPrice(product.price)}</p>
          <p className="card__stock">Disponibles: {product.available}</p>
        </div>
      </Link>
    </article>
  );
};
