import { useEffect, useState } from "react";
import { Heart, MapPin, Users } from "lucide-react";
import PageSection from "../components/ui/PageSection";
import { searchCountries } from "../data/countrySearch";
import { destinations } from "../data/destinations";
import {
  getCountryByNumericCode,
  type CountryDetails,
} from "../services/countryService";

type CountryLoadResult =
  | { status: "success"; details: CountryDetails }
  | { status: "error" };

type DestinationCardData = {
  key: string;
  name: string;
  image: string;
  flagImage?: string;
  location?: string;
  population?: string;
  description?: string;
  status: "ready" | "loading" | "error";
};

const featuredCountryNames = new Set(
  destinations.map(({ countryName }) => countryName),
);
const otherCountries = searchCountries("").filter(
  ({ name }) => !featuredCountryNames.has(name),
);

function formatPopulation(population: number) {
  return new Intl.NumberFormat("pt-PT", {
    notation: "compact",
    compactDisplay: "long",
    maximumFractionDigits: 1,
  }).format(population);
}

function DestinationCard({ destination }: { destination: DestinationCardData }) {
  return (
    <article
      className="destination-showcase-card"
      aria-label={`Destino: ${destination.name}`}
    >
      <div className="destination-showcase-photo">
        {destination.image ? (
          <img
            src={destination.image}
            alt={`Paisagem de ${destination.name}`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div
            className="destination-showcase-image-placeholder"
            aria-hidden="true"
          />
        )}
        {destination.flagImage ? (
          <img
            className="destination-showcase-flag"
            src={destination.flagImage}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span
            className="destination-showcase-flag destination-showcase-flag-placeholder"
            aria-hidden="true"
          />
        )}
      </div>
      <Heart
        className="destination-showcase-heart"
        aria-hidden="true"
        size={28}
      />
      <div className="destination-showcase-content">
        <h2>{destination.name}</h2>
        {destination.status === "ready" ? (
          <>
            <div className="destination-showcase-meta">
              <span>
                <MapPin aria-hidden="true" size={16} />
                {destination.location}
              </span>
              <span>
                <Users aria-hidden="true" size={16} />
                {destination.population}
              </span>
            </div>
            <p>{destination.description}</p>
          </>
        ) : (
          <p
            className="destination-showcase-status"
            role={destination.status === "error" ? "status" : undefined}
          >
            {destination.status === "error"
              ? "Não foi possível carregar os dados deste país."
              : "A carregar dados do país..."}
          </p>
        )}
      </div>
    </article>
  );
}

export default function DestinationsPage() {
  const [countryResults, setCountryResults] = useState<
    Record<string, CountryLoadResult>
  >({});

  useEffect(() => {
    const controller = new AbortController();
    let nextCountryIndex = 0;

    async function loadCountryDetails() {
      while (!controller.signal.aborted) {
        const country = otherCountries[nextCountryIndex];
        nextCountryIndex += 1;

        if (!country) {
          return;
        }

        try {
          const details = await getCountryByNumericCode(
            country.numericCode,
            controller.signal,
          );
          setCountryResults((current) => ({
            ...current,
            [country.numericCode]: { status: "success", details },
          }));
        } catch {
          if (controller.signal.aborted) {
            return;
          }

          setCountryResults((current) => ({
            ...current,
            [country.numericCode]: { status: "error" },
          }));
        }
      }
    }

    const workers = Math.min(8, otherCountries.length);
    for (let index = 0; index < workers; index += 1) {
      void loadCountryDetails();
    }

    return () => controller.abort();
  }, []);

  const featuredCards: DestinationCardData[] = destinations.map(
    ({ countryName, description, flagImage, image, location, name, population }) => ({
      key: countryName,
      name,
      image,
      flagImage,
      location,
      population,
      description,
      status: "ready",
    }),
  );

  const countryCards: DestinationCardData[] = otherCountries.map((country) => {
    const result = countryResults[country.numericCode];
    const name = country.aliases[0] ?? country.name;

    if (!result) {
      return {
        key: country.numericCode,
        name,
        image: "",
        status: "loading",
      };
    }

    if (result.status === "error") {
      return {
        key: country.numericCode,
        name,
        image: "",
        status: "error",
      };
    }

    const { details } = result;

    return {
      key: country.numericCode,
      name,
      image: "",
      flagImage: `https://flagcdn.com/w80/${details.alpha2Code.toLowerCase()}.png`,
      location: details.capital
        ? `${details.capital}, ${name}`
        : `Capital não disponível, ${name}`,
      population:
        details.population === undefined
          ? "População não disponível"
          : `~ ${formatPopulation(details.population)}`,
      description: `Descubra a cultura e os lugares marcantes de ${name}.`,
      status: "ready",
    };
  });

  return (
    <PageSection
      className="content-page destinations-page"
      id="destinos"
      title="Destinos"
    >
      <p className="destinations-intro">
        Descubra países incríveis, conheça novas culturas e planeie a sua
        próxima viagem!
      </p>

      <div className="destination-showcase-grid">
        {[...featuredCards, ...countryCards].map((destination) => (
          <DestinationCard
            destination={destination}
            key={destination.key}
          />
        ))}
      </div>
    </PageSection>
  );
}
