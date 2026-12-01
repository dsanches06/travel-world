import { Heart } from "lucide-react";
import PageSection from "../components/ui/PageSection";

export default function FavoritesPage() {
  return (
    <PageSection className="content-page" id="favoritos" title="Favoritos">
      <div className="empty-favorites">
        <Heart aria-hidden="true" size={30} />
        <p>Os destinos que guardar aparecerão aqui.</p>
        <span aria-hidden="true" className="skeleton-line favorites-placeholder-line" />
      </div>
    </PageSection>
  );
}
