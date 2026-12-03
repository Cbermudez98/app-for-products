import { useSelector } from "react-redux";
import { Link } from "react-router";
import { StatusMessage } from "../../components/statusMessage/Index";
import {
  useGetProductsQuery,
  useGetTransactionQuery,
} from "../../redux/apiSlice";
import type { RootState } from "../../redux/store";
import { formatDateTime } from "../../utils/format/formatDate";
import { formatCents } from "../../utils/format/formatPrice";
import { useTranslation } from "../../i18n/useTranslation";
import "./transactions.css";

const TransactionRow = ({ uuid }: { uuid: string }) => {
  const { t, locale } = useTranslation();
  const { data, isLoading, error } = useGetTransactionQuery(uuid, {
    refetchOnMountOrArgChange: true,
  });
  const { data: products } = useGetProductsQuery();

  if (isLoading)
    return <li className="transactions__item transactions__item--loading" />;
  if (!data)
    return (
      <li className="transactions__item">
        <p className="transactions__product">{t("transactions.unavailable")}</p>
        <p className="transactions__meta">
          {error && "status" in error && error.status === 404
            ? t("transactions.notRegistered")
            : t("transactions.queryError")}
        </p>
      </li>
    );

  const product = products?.find(({ uuid }) => uuid === data.productUuid);
  return (
    <li>
      <Link className="transactions__item" to={`/transactions/${uuid}`}>
        <div className="transactions__info">
          <p className="transactions__product">
            {product?.name ?? t("transactions.product")}
          </p>
          <p className="transactions__meta">
            {formatDateTime(data.createdAt, locale)}
          </p>
        </div>
        <div className="transactions__summary">
          <span
            className={`transactions__status transactions__status--${data.status.toLowerCase()}`}
          >
            {t(`transactions.status.${data.status}`)}
          </span>
          <span className="transactions__total">
            {formatCents(data.totalInCents, locale)}
          </span>
        </div>
      </Link>
    </li>
  );
};

export const Transactions = () => {
  const { t } = useTranslation();
  const history = useSelector((state: RootState) => state.history);

  if (!history.length)
    return (
      <StatusMessage
        title={t("transactions.emptyTitle")}
        message={t("transactions.emptyMessage")}
        showBackLink
      />
    );
  return (
    <main className="transactions">
      <h1 className="transactions__title">{t("transactions.title")}</h1>
      <p className="transactions__hint">
        {t("transactions.hint")} <Link to="/">{t("common.keepShopping")}</Link>
      </p>
      <ul className="transactions__list">
        {history.map((uuid) => (
          <TransactionRow key={uuid} uuid={uuid} />
        ))}
      </ul>
    </main>
  );
};
