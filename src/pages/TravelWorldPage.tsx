import {
  Compass,
  Globe2,
  MapPin,
  Plane,
  Search,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import PageSection from "../components/ui/PageSection";
import WorldMap from "../components/ui/WorldMap";
import {
  getCountryByNumericCode,
  type CountryDetails,
} from "../services/countryService";

const destinations = ["França", "Itália", "Japão", "Canadá"];
const popularDestinations = ["França", "Itália", "Japão", "Canadá", "Brasil"];

function SkeletonLine({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`skeleton-line ${className}`.trim()} />;
}

export default function TravelWorldPage() {
  const [selectedNumericCode, setSelectedNumericCode] = useState<string | null>(
    null,
  );
  const [selectedIslandName, setSelectedIslandName] = useState<string | null>(
    null,
  );
  const [selectedCountry, setSelectedCountry] =
    useState<CountryDetails | null>(null);
  const [countryLoading, setCountryLoading] = useState(false);
  const [countryError, setCountryError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedNumericCode) {
      return;
    }

    const controller = new AbortController();

    void getCountryByNumericCode(selectedNumericCode, controller.signal)
      .then(setSelectedCountry)
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setCountryError(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar os dados do país.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCountryLoading(false);
        }
      });

    return () => controller.abort();
  }, [selectedNumericCode]);

  const handleCountrySelect = (
    numericCode: string,
    islandName?: string,
  ) => {
    if (
      numericCode === selectedNumericCode &&
      islandName === selectedIslandName
    ) {
      setSelectedNumericCode(null);
      setSelectedIslandName(null);
      setSelectedCountry(null);
      setCountryError(null);
      setCountryLoading(false);
      return;
    }

    setSelectedIslandName(islandName ?? null);

    if (numericCode === selectedNumericCode) {
      return;
    }

    setSelectedCountry(null);
    setCountryError(null);
    setCountryLoading(true);
    setSelectedNumericCode(numericCode);
  };

  return (
    <>
      <PageSection
        className="hero-section"
        headingLevel={1}
        id="inicio"
        title={
          <>
            Descubra
            <br />o Mundo
          </>
        }
        titleClassName="hero-heading"
      >
        <WorldMap
          selectedNumericCode={selectedNumericCode}
          onCountrySelect={handleCountrySelect}
        />
        <div className="hero-content">
          <p className="hero-description">
            Explore países, conheça bandeiras e planeie a sua próxima viagem!
          </p>
          <div className="search-placeholder" aria-hidden="true">
            <Search size={18} />
            <SkeletonLine className="search-line" />
          </div>
        </div>
        <div className="flight-path" aria-hidden="true">
          <svg
            className="flight-trail"
            viewBox="0 0 260 100"
            preserveAspectRatio="none"
          >
            <path d="M8 78 C 20 30, 48 27, 73 45 C 105 70, 139 87, 173 51" />
          </svg>
          <Plane className="flight-plane" size={30} strokeWidth={1.5} />
        </div>
        {selectedNumericCode && (
          <aside className="country-info-card" aria-live="polite">
            <button
              className="country-info-close"
              type="button"
              aria-label="Fechar informações do país"
              onClick={() => {
                setSelectedNumericCode(null);
                setSelectedIslandName(null);
                setSelectedCountry(null);
                setCountryError(null);
                setCountryLoading(false);
              }}
            >
              <X aria-hidden="true" size={18} />
            </button>
            {countryLoading && <p role="status">A carregar informações...</p>}
            {countryError && <p role="alert">{countryError}</p>}
            {selectedCountry && (
              <>
                <div className="country-info-heading">
                  <span className="country-info-flag" aria-hidden="true">
                    {selectedCountry.flag}
                  </span>
                  <div>
                    <h2>{selectedIslandName ?? selectedCountry.name}</h2>
                    <p>{selectedCountry.alpha2Code}</p>
                  </div>
                </div>
                <dl className="country-info-details">
                  <div>
                    <dt>
                      <MapPin aria-hidden="true" size={15} />
                      Capital
                    </dt>
                    <dd>{selectedCountry.capital || "Não informado"}</dd>
                  </div>
                  <div>
                    <dt>
                      <Globe2 aria-hidden="true" size={15} />
                      Região
                    </dt>
                    <dd>{selectedCountry.region || "Não informado"}</dd>
                  </div>
                  <div>
                    <dt>
                      <Users aria-hidden="true" size={15} />
                      População
                    </dt>
                    <dd>
                      {selectedCountry.population === undefined
                        ? "Não informado"
                        : new Intl.NumberFormat("pt-PT").format(
                            selectedCountry.population,
                          )}
                    </dd>
                  </div>
                </dl>
              </>
            )}
          </aside>
        )}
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
