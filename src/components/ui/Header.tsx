import { Globe2, Heart, House, Info, Star } from "lucide-react";
import { Link, NavLink } from "react-router";
import ThemeToggle from "./ThemeToggle";

const navigation = [
  { to: "/", label: "Início", Icon: House },
  { to: "/destinos", label: "Destinos", Icon: Star },
  { to: "/favoritos", label: "Favoritos", Icon: Heart },
  { to: "/sobre", label: "Sobre", Icon: Info },
];

export default function Header() {
  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="TravelWorld, página inicial">
        <Globe2 className="brand-icon" aria-hidden="true" size={32} />
        <span className="brand-copy">
          <span className="brand-name">
            Travel<span>World</span>
          </span>
          <span className="brand-tagline">Explore o mundo</span>
        </span>
      </Link>

      <nav
        className="primary-navigation"
        id="primary-navigation"
        aria-label="Navegação principal"
      >
        {navigation.map(({ to, label, Icon }) => (
          <NavLink
            className={({ isActive }) =>
              `navigation-link${isActive ? " is-active" : ""}`
            }
            end={to === "/"}
            to={to}
            key={label}
          >
            <Icon aria-hidden="true" size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="header-actions">
        <ThemeToggle />
        <span className="header-divider" aria-hidden="true" />
        <button
          className="google-button"
          type="button"
          disabled
          aria-label="Entrar com Google, disponível em breve"
        >
          <span className="google-mark" aria-hidden="true">
            G
          </span>
          <span>Entrar com Google</span>
        </button>
      </div>
    </header>
  );
}
