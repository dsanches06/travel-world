import { MapPin } from "lucide-react";
import PageSection from "../components/ui/PageSection";

const destinations = ["França", "Itália", "Japão", "Canadá"];

function SkeletonLine({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`skeleton-line ${className}`.trim()} />;
}

export default function DestinationsPage() {
  return (
    <PageSection className="content-page" id="destinos" title="Destinos">
      <div className="destination-grid">
        {destinations.map((destination, index) => (
          <article
            className={`destination-card destination-card-${index + 1}`}
            key={destination}
            aria-label={`Prévia de destino: ${destination}`}
          >
            <div className="destination-image-placeholder" aria-hidden="true" />
            <div className="destination-card-content" aria-hidden="true">
              <SkeletonLine className="destination-name-line" />
              <SkeletonLine className="destination-description-line" />
            </div>
          </article>
        ))}
      </div>
      <div className="destination-map-placeholder" aria-hidden="true">
        <MapPin size={22} />
        <SkeletonLine className="map-placeholder-line" />
      </div>
    </PageSection>
  );
}
