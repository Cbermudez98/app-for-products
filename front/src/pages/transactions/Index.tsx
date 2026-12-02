import { useSelector } from "react-redux";
import { Link } from "react-router";
import { StatusMessage } from "../../components/statusMessage/Index";
import type { PaymentStatus } from "../../interfaces/payment.interface";
import {
  useGetProductsQuery,
  useGetTransactionQuery,
} from "../../redux/apiSlice";
import type { RootState } from "../../redux/store";
import { formatCents } from "../../utils/format/formatPrice";
import "./transactions.css";

const STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "En proceso",
  APPROVED: "Aprobada",
  DECLINED: "Rechazada",
  VOIDED: "Anulada",
  ERROR: "Error",
};

const dateFormatter = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
});

const TransactionRow = ({ uuid }: { uuid: string }) => {
  const { data, isLoading, error } = useGetTransactionQuery(uuid, {
    refetchOnMountOrArgChange: true,
  });
  const { data: products } = useGetProductsQuery();

  if (isLoading)
    return <li className="transactions__item transactions__item--loading" />;
  if (!data)
    return (
      <li className="transactions__item">
        <p className="transactions__product">Compra no disponible</p>
        <p className="transactions__meta">
          {error && "status" in error && error.status === 404
            ? "No llegó a registrarse"
            : "No pudimos consultarla"}
        </p>
      </li>
    );

  const product = products?.find(({ uuid }) => uuid === data.productUuid);
  return (
    <li>
      <Link className="transactions__item" to={`/transactions/${uuid}`}>
        <div className="transactions__info">
          <p className="transactions__product">{product?.name ?? "Producto"}</p>
          <p className="transactions__meta">
            {dateFormatter.format(new Date(data.createdAt))}
          </p>
        </div>
        <div className="transactions__summary">
          <span
            className={`transactions__status transactions__status--${data.status.toLowerCase()}`}
          >
            {STATUS_LABELS[data.status]}
          </span>
          <span className="transactions__total">
            {formatCents(data.totalInCents)}
          </span>
        </div>
      </Link>
    </li>
  );
};

export const Transactions = () => {
  const history = useSelector((state: RootState) => state.history);

  if (!history.length)
    return (
      <StatusMessage
        title="Aún no tienes compras"
        message="Aquí verás las compras que hagas desde este dispositivo."
        showBackLink
      />
    );
  return (
    <main className="transactions">
      <h1 className="transactions__title">Mis compras</h1>
      <p className="transactions__hint">
        Compras hechas desde este dispositivo.{" "}
        <Link to="/">Seguir comprando</Link>
      </p>
      <ul className="transactions__list">
        {history.map((uuid) => (
          <TransactionRow key={uuid} uuid={uuid} />
        ))}
      </ul>
    </main>
  );
};
