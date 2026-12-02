import { useNavigate } from "react-router";
import type { IProduct } from "../../interfaces/products.interface";
import { formatPrice } from "../../utils/format/formatPrice";
import "./card.css";

export const Card = ({ product }: { product: IProduct }) => {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate(`/products/${product.uuid}`);
  };
  return (
    <article className="card" onClick={handleClick}>
      <img className="card__image" src={product.image} alt={product.name} />
      <div className="card__body">
        <h3 className="card__title">{product.name}</h3>
        <p className="card__description">{product.description}</p>
        <p className="card__price">{formatPrice(product.price)}</p>
        <p className="card__stock">Disponibles: {product.available}</p>
      </div>
    </article>
  );
};
