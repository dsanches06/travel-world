import { MapPin } from "lucide-react";
import PageSection from "../components/ui/PageSection";
import { searchCountries } from "../data/countrySearch";

function SkeletonLine({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`skeleton-line ${className}`.trim()} />;
}

export default function DestinationsPage() {
  const countries = searchCountries("");

  return (
    <PageSection className="content-page" id="destinos" title="Destinos">
      <div className="all-destinations-grid">
        {countries.map(({ name, numericCode }) => (
          <article
            className="all-destination-card"
            key={numericCode}
          >
            <MapPin aria-hidden="true" size={18} />
            <h2>{name}</h2>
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
