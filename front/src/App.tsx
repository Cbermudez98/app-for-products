import "./App.css";
import { Card } from "./components/card/Index";
import { Loader } from "./components/loader/Index";
import { StatusMessage } from "./components/statusMessage/Index";
import { useGetProductsQuery } from "./redux/apiSlice";

function App() {
  const { data, isLoading, isFetching, error, refetch } = useGetProductsQuery();

  if (isLoading) return <Loader message="Cargando los productos..." />;
  if (error)
    return (
      <StatusMessage
        variant="error"
        title="No pudimos cargar los productos"
        message="Ocurrió un problema. Inténtalo de nuevo."
        onRetry={refetch}
        isRetrying={isFetching}
      />
    );
  if (!data?.length)
    return (
      <StatusMessage
        title="No hay productos"
        message="Por ahora no tenemos productos disponibles."
      />
    );
  return (
    <main className="product-list">
      {data.map((product) => (
        <Card key={product.uuid} product={product} />
      ))}
    </main>
  );
}

export default App;
