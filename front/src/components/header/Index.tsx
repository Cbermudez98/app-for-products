import { useSelector } from "react-redux";
import { Link, NavLink } from "react-router";
import { useTranslation } from "../../i18n/useTranslation";
import type { RootState } from "../../redux/store";
import { PreferencesControls } from "../preferencesControls/Index";
import "./header.css";
import "./pendingPayment.css";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `header__link ${isActive ? "header__link--active" : ""}`;

export const Header = () => {
  const { t } = useTranslation();
  const purchases = useSelector((state: RootState) => state.history.length);
  const pendingPayment = useSelector(
    (state: RootState) => state.checkout.transactionUuid,
  );

  return (
    <header className="header">
      <nav className="header__content" aria-label={t("header.nav")}>
        <Link className="header__brand" to="/">
          {t("header.brand")}
        </Link>
        <div className="header__links">
          {pendingPayment && (
            <NavLink
              className={(state) => `${navClass(state)} header__pending`}
              to={`/transactions/${pendingPayment}`}
              aria-label={t("header.pending")}
            >
              <span className="header__spinner" aria-hidden="true" />
              <span className="header__pending-text">
                {t("header.pending")}
              </span>
            </NavLink>
          )}
          <NavLink
            className={(state) => `${navClass(state)} header__home`}
            to="/"
            end
          >
            {t("header.home")}
          </NavLink>
          <NavLink className={navClass} to="/transactions" end>
            {t("header.purchases")}
            {purchases > 0 && (
              <span className="header__badge" aria-label={`${purchases}`}>
                {purchases}
              </span>
            )}
          </NavLink>
        </div>
        <PreferencesControls />
      </nav>
    </header>
  );
};
