import "./App.css";
import { Card } from "./components/card/Index";
import { Loader } from "./components/loader/Index";
import { StatusMessage } from "./components/statusMessage/Index";
import { useGetProductsQuery } from "./redux/apiSlice";
import { useTranslation } from "./i18n/useTranslation";

const PRIORITY_IMAGES = 4;

function App() {
  const { t } = useTranslation();
  const { data, isLoading, isFetching, error, refetch } = useGetProductsQuery();

  if (isLoading) return <Loader message={t("products.loading")} />;
  if (error)
    return (
      <StatusMessage
        variant="error"
        title={t("products.errorTitle")}
        message={t("common.tryAgain")}
        onRetry={refetch}
        isRetrying={isFetching}
      />
    );
  if (!data?.length)
    return (
      <StatusMessage
        title={t("products.emptyTitle")}
        message={t("products.emptyMessage")}
      />
    );
  return (
    <main className="product-list">
      {data.map((product, index) => (
        <Card
          key={product.uuid}
          product={product}
          isPriority={index < PRIORITY_IMAGES}
        />
      ))}
    </main>
  );
}

export default App;
