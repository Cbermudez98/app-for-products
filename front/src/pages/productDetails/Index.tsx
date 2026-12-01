import { useParams } from "react-router";
import { Loader } from "../../components/loader/Index";
import { ProductInfo } from "../../components/productInfo/Index";
import { StatusMessage } from "../../components/statusMessage/Index";
import { useGetProductByIdQuery } from "../../redux/apiSlice";

export const ProductDetail = () => {
  const { uuid } = useParams();
  const { data, isLoading, isFetching, error, refetch } =
    useGetProductByIdQuery(String(uuid), {
      skip: !uuid,
    });

  if (isLoading) return <Loader message="Cargando el producto..." />;
  if (error)
    return (
      <StatusMessage
        variant="error"
        title="No pudimos cargar el producto"
        message="Ocurrió un problema. Inténtalo de nuevo."
        onRetry={refetch}
        isRetrying={isFetching}
        showBackLink
      />
    );
  if (!data)
    return (
      <StatusMessage
        title="Producto no encontrado"
        message="El producto que buscas no existe o ya no está disponible."
        showBackLink
      />
    );
  return <ProductInfo product={data} />;
};
