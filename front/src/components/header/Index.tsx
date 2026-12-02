import { useSelector } from "react-redux";
import { Link, NavLink } from "react-router";
import type { RootState } from "../../redux/store";
import "./header.css";
import "./pendingPayment.css";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `header__link ${isActive ? "header__link--active" : ""}`;

export const Header = () => {
  const purchases = useSelector((state: RootState) => state.history.length);
  const pendingPayment = useSelector(
    (state: RootState) => state.checkout.transactionUuid,
  );

  return (
    <header className="header">
      <nav className="header__content" aria-label="Principal">
        <Link className="header__brand" to="/">
          Tienda
        </Link>
        <div className="header__links">
          {pendingPayment && (
            <NavLink
              className={(state) => `${navClass(state)} header__pending`}
              to={`/transactions/${pendingPayment}`}
              aria-label="Pago en proceso"
            >
              <span className="header__spinner" aria-hidden="true" />
              <span className="header__pending-text">Pago en proceso</span>
            </NavLink>
          )}
          <NavLink className={navClass} to="/" end>
            Inicio
          </NavLink>
          <NavLink className={navClass} to="/transactions" end>
            Mis compras
            {purchases > 0 && (
              <span className="header__badge" aria-label={`${purchases}`}>
                {purchases}
              </span>
            )}
          </NavLink>
        </div>
      </nav>
    </header>
  );
};
