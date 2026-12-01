import { useState } from "react";
import {
  Globe2,
  Heart,
  House,
  Info,
  Menu,
  Plane,
  Star,
  X,
} from "lucide-react";
import { Link, NavLink } from "react-router";
import ThemeToggle from "./ThemeToggle";

const navigation = [
  { to: "/", label: "Início", Icon: House },
  { to: "/destinos", label: "Destinos", Icon: Star },
  { to: "/favoritos", label: "Favoritos", Icon: Heart },
  { to: "/sobre", label: "Sobre", Icon: Info },
];

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="TravelWorld, página inicial">
        <span className="brand-mark" aria-hidden="true">
          <Globe2 size={37} strokeWidth={1.8} />
          <Plane className="brand-plane" size={17} fill="currentColor" />
        </span>
        <span className="brand-copy">
          <span className="brand-name">
            Travel<span>World</span>
          </span>
          <span className="brand-tagline">Explore o mundo</span>
        </span>
      </Link>

      <button
        className="mobile-menu-toggle icon-button"
        type="button"
        aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
        aria-expanded={isMenuOpen}
        aria-controls="primary-navigation"
        onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
      >
        {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
      </button>

      <nav
        className={`primary-navigation${isMenuOpen ? " is-open" : ""}`}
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
            onClick={closeMenu}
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
