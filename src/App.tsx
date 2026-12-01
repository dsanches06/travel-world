import { BrowserRouter, Route, Routes } from "react-router";
import { ThemeProvider } from "./context/ThemeProvider";
import MainLayout from "./pages/MainLayout";
import AboutPage from "./pages/AboutPage";
import DestinationsPage from "./pages/DestinationsPage";
import FavoritesPage from "./pages/FavoritesPage";
import TravelWorldPage from "./pages/TravelWorldPage";

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<TravelWorldPage />} />
            <Route path="destinos" element={<DestinationsPage />} />
            <Route path="favoritos" element={<FavoritesPage />} />
            <Route path="sobre" element={<AboutPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
