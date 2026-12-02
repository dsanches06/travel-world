import {
  ArrowRight,
  Compass,
  Globe2,
  MapPin,
  Search,
  Star,
  Users,
  X,
} from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Link } from "react-router";
import PageSection from "../components/ui/PageSection";
import WorldMap from "../components/ui/WorldMap";
import {
  getCountryByNumericCode,
  type CountryDetails,
} from "../services/countryService";

const destinations = [
  {
    name: "França",
    image:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=480&q=80",
  },
  {
    name: "Itália",
    image:
      "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=480&q=80",
  },
  {
    name: "Japão",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=480&q=80",
  },
  { name: "Canadá" },
];
const popularDestinations = ["França", "Itália", "Japão", "Canadá", "Brasil"];
const flightRoute =
  "M8 78 C 28 36, 54 18, 86 39 C 113 58, 137 81, 163 58 C 190 35, 213 12, 244 21";

function SkeletonLine({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`skeleton-line ${className}`.trim()} />;
}

export default function TravelWorldPage() {
  const flightMaskId = `flight-reveal-${useId().replace(/:/g, "")}`;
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
    const selectedLocationName = islandName ?? null;

    if (
      numericCode === selectedNumericCode &&
      selectedLocationName === selectedIslandName
    ) {
      setSelectedNumericCode(null);
      setSelectedIslandName(null);
      setSelectedCountry(null);
      setCountryError(null);
      setCountryLoading(false);
      return;
    }

    setSelectedIslandName(selectedLocationName);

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
        title="Descubra o Mundo"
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
            viewBox="0 0 320 100"
            preserveAspectRatio="none"
          >
            <defs>
              <mask id={flightMaskId} maskUnits="userSpaceOnUse">
                <path
                  d={flightRoute}
                  fill="none"
                  pathLength="1000"
                  stroke="white"
                  strokeDasharray="1000"
                  strokeDashoffset="1000"
                  strokeWidth="4"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    dur="3.6s"
                    fill="freeze"
                    from="1000"
                    to="0"
                  />
                </path>
              </mask>
            </defs>
            <path
              className="flight-trail-path flight-trail-animated"
              d={flightRoute}
              mask={`url(#${flightMaskId})`}
            />
            <path
              className="flight-trail-path flight-trail-static"
              d={flightRoute}
            />
            <g className="flight-plane-motion">
              <animateMotion
                dur="3.6s"
                fill="freeze"
                path={flightRoute}
                rotate="auto"
              />
              <path
                className="flight-plane-icon"
                d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"
                transform="translate(-12 -12) rotate(45 12 12)"
              />
            </g>
            <g
              className="flight-plane-static"
              transform="translate(173 51)"
            >
              <path
                className="flight-plane-icon"
                d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"
                transform="translate(-12 -12) rotate(45 12 12)"
              />
            </g>
          </svg>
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
        <div className="mobile-destinations-heading">
          <h2>
            <Star aria-hidden="true" fill="currentColor" size={22} />
            Destinos Populares
          </h2>
          <Link to="/destinos">
            Ver todos
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </div>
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
            {destinations.map(({ image, name }, index) => (
              <article
                className={`destination-card destination-card-${index + 1}`}
                key={name}
                aria-label={`Destino popular: ${name}`}
              >
                {image && (
                  <img
                    className="destination-card-photo"
                    src={image}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="destination-image-placeholder" aria-hidden="true" />
                <div className="destination-card-content">
                  <h3 className="destination-card-name">{name}</h3>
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
