import { useSelector } from "react-redux";
import { Link, NavLink } from "react-router";
import type { RootState } from "../../redux/store";
import "./header.css";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `header__link ${isActive ? "header__link--active" : ""}`;

export const Header = () => {
  const purchases = useSelector((state: RootState) => state.history.length);

  return (
    <header className="header">
      <nav className="header__content" aria-label="Principal">
        <Link className="header__brand" to="/">
          Tienda
        </Link>
        <div className="header__links">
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
