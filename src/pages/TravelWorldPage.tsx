import { Compass, Search } from "lucide-react";
import PageSection from "../components/ui/PageSection";

const destinations = ["França", "Itália", "Japão", "Canadá"];
const popularDestinations = ["França", "Itália", "Japão", "Canadá", "Brasil"];

function SkeletonLine({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`skeleton-line ${className}`.trim()} />;
}

export default function TravelWorldPage() {
  return (
    <>
      <PageSection
        className="hero-section"
        headingLevel={1}
        id="inicio"
        title="Descubra o mundo"
        titleClassName="visually-hidden"
      >
        <div className="hero-content">
          <div className="hero-copy-skeleton" aria-hidden="true">
            <SkeletonLine className="hero-title-line" />
            <SkeletonLine className="hero-title-line hero-title-line-short" />
            <SkeletonLine className="hero-description-line" />
            <SkeletonLine className="hero-description-line hero-description-line-short" />
          </div>
          <div className="search-placeholder" aria-hidden="true">
            <Search size={18} />
            <SkeletonLine className="search-line" />
          </div>
        </div>
      </PageSection>

      <PageSection
        className="destinations-section"
        id="destinos"
        title="Destinos populares"
        titleClassName="visually-hidden"
      >
        <div className="destinations-layout">
          <aside className="popular-list" aria-label="Lista de destinos populares">
            <div className="popular-list-heading">
              <span className="popular-list-icon">
                <Compass aria-hidden="true" size={14} />
              </span>
              <span>Destinos populares</span>
            </div>
            <div className="popular-items">
              {popularDestinations.map((destination) => (
                <div className="popular-item" key={destination} aria-hidden="true">
                  <SkeletonLine className="popular-thumb" />
                  <SkeletonLine className="popular-label" />
                  <span className="popular-chevron">›</span>
                </div>
              ))}
            </div>
          </aside>
          <div className="destination-grid" aria-label="Prévia dos cartões de destino">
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
        </div>
      </PageSection>
    </>
  );
}
