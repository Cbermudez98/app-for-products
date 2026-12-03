import { useParams } from "react-router";
import { Loader } from "../../components/loader/Index";
import { ProductInfo } from "../../components/productInfo/Index";
import { StatusMessage } from "../../components/statusMessage/Index";
import { useGetProductByIdQuery } from "../../redux/apiSlice";
import { useTranslation } from "../../i18n/useTranslation";

export const ProductDetail = () => {
  const { t } = useTranslation();
  const { uuid } = useParams();
  const { data, isLoading, isFetching, error, refetch } =
    useGetProductByIdQuery(String(uuid), {
      skip: !uuid,
    });

  if (isLoading) return <Loader message={t("product.loading")} />;
  if (error)
    return (
      <StatusMessage
        variant="error"
        title={t("product.errorTitle")}
        message={t("common.tryAgain")}
        onRetry={refetch}
        isRetrying={isFetching}
        showBackLink
      />
    );
  if (!data)
    return (
      <StatusMessage
        title={t("product.notFoundTitle")}
        message={t("product.notFoundMessage")}
        showBackLink
      />
    );
  return <ProductInfo product={data} />;
};
