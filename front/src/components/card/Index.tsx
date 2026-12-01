import type { IProduct } from "../../interfaces/products.interface";

export const Card = ({ product }: { product: IProduct }) => {
  return (
    <>
      <img src={product.image} style={{ width: "60px", height: "60px" }}></img>
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <p>${product.price}</p>
      <p>{product.stock}</p>
    </>
  );
};
