import { useEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";
import DestinationCard from "../components/destinations/DestinationCard";
import { useFavorites } from "../context/FavoritesContext";
import PageSection from "../components/ui/PageSection";
import Pagination, { ITEMS_PER_PAGE } from "../components/ui/Pagination";
import { countryImageUrls } from "../data/countryImageUrls";

export default function FavoritesPage() {
  const { favorites, isFavorite, toggleFavorite } = useFavorites();
  const [page, setPage] = useState(1);
  const gridRef = useRef<HTMLDivElement>(null);
  const totalPages = Math.ceil(favorites.length / ITEMS_PER_PAGE);
  const currentPage = Math.min(page, Math.max(1, totalPages));
  const visibleFavorites = favorites.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  ).map((destination) => ({
    ...destination,
    image: destination.image || countryImageUrls[destination.key] || "",
    description: /^\d{3}$/.test(destination.key)
      ? undefined
      : destination.description,
  }));

  useEffect(() => {
    if (page !== currentPage) {
      setPage(currentPage);
    }
  }, [currentPage, page]);

  function changePage(nextPage: number) {
    setPage(nextPage);
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <PageSection
      className="content-page favorites-page"
      id="favoritos"
      title="Favoritos"
    >
      {favorites.length === 0 ? (
        <div className="empty-favorites">
          <Heart aria-hidden="true" size={30} />
          <p>Os destinos guardados nos cartões aparecerão aqui.</p>
        </div>
      ) : (
        <>
          <div className="destination-showcase-grid favorites-grid" ref={gridRef}>
            {visibleFavorites.map((destination) => (
              <DestinationCard
                destination={destination}
                isFavorite={isFavorite(destination.key)}
                key={destination.key}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
          <Pagination
            ariaLabel="Paginação dos favoritos"
            page={currentPage}
            pageSize={ITEMS_PER_PAGE}
            total={favorites.length}
            onChange={changePage}
          />
        </>
      )}
    </PageSection>
  );
}
