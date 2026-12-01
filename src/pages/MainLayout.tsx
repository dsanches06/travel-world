import { Outlet, useLocation } from "react-router";
import BottomNavigation from "../components/ui/BottomNavigation";
import Footer from "../components/ui/Footer";
import Header from "../components/ui/Header";

export default function MainLayout() {
  const isHomePage = useLocation().pathname === "/";

  return (
    <div className={`app-shell${isHomePage ? " is-home-page" : ""}`}>
      <Header />
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />
      <BottomNavigation />
    </div>
  );
}
