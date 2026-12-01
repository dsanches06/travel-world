import { Compass, Heart, House, UserRound } from "lucide-react";
import { NavLink } from "react-router";

const navigationItems = [
  { to: "/", label: "Início", Icon: House },
  { to: "/destinos", label: "Explorar", Icon: Compass },
  { to: "/favoritos", label: "Favoritos", Icon: Heart },
  { to: "/sobre", label: "Perfil", Icon: UserRound },
];

export default function BottomNavigation() {
  return (
    <nav className="mobile-bottom-navigation" aria-label="Navegação mobile">
      {navigationItems.map(({ to, label, Icon }) => (
        <NavLink
          className={({ isActive }) =>
            `mobile-bottom-navigation-link${isActive ? " is-active" : ""}`
          }
          end={to === "/"}
          key={label}
          to={to}
        >
          <Icon aria-hidden="true" size={21} strokeWidth={2.2} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
