import { NavLink } from "react-router";
import navigationItems from "./navigationItems";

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
