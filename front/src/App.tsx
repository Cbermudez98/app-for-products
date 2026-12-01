import "./App.css";
import { Card } from "./components/card/Index";
import { useGetProductsQuery } from "./redux/apiSlice";

function App() {
  const { data, isLoading, error } = useGetProductsQuery();
  if (isLoading) return <p>Cargando los productos</p>;
  if (error) return <p>Error al cargar los datos</p>;
  if (!data) return <p>Error al obtener los productos</p>;
  return (
    <>
      {data.map((product) => (
        <Card key={product.uuid} product={product} />
      ))}
    </>
  );
}

export default App;
