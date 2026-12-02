import { useEffect, useRef, useState } from "react";
import { geoNaturalEarth1, geoOrthographic, geoPath } from "d3-geo";
import DestinationCard from "../components/destinations/DestinationCard";
import {
  useFavorites,
  type FavoriteDestination,
} from "../context/FavoritesContext";
import PageSection from "../components/ui/PageSection";
import Pagination, { ITEMS_PER_PAGE } from "../components/ui/Pagination";
import { searchCountries } from "../data/countrySearch";
import { countryImageUrls } from "../data/countryImageUrls";
import { destinations } from "../data/destinations";
import { countryFeatures } from "../data/worldCountries";
import {
  getCountryByNumericCode,
  type CountryDetails,
} from "../services/countryService";

type CountryLoadResult =
  | { status: "success"; details: CountryDetails }
  | { status: "error" };

type Continent = "europe" | "asia" | "america" | "africa" | "oceania";
type ContinentFilter = "all" | Continent;

type DestinationCardData = FavoriteDestination & {
  continent?: Continent;
  status: "ready" | "loading" | "error";
};

type ContinentIconPaths = Record<Continent, string[]>;

const continentFilters: Array<{
  id: ContinentFilter;
  label: string;
}> = [
  { id: "all", label: "Todos" },
  { id: "europe", label: "Europa" },
  { id: "asia", label: "Ásia" },
  { id: "america", label: "América" },
  { id: "africa", label: "África" },
  { id: "oceania", label: "Oceania" },
];

const featuredCountryNames = new Set(
  destinations.map(({ countryName }) => countryName),
);
const featuredContinents: Record<string, Continent> = {
  France: "europe",
  Italy: "europe",
  Japan: "asia",
  Canada: "america",
  Brazil: "america",
};
const otherCountries = searchCountries("").filter(
  ({ name }) => !featuredCountryNames.has(name),
);
const globeProjection = geoOrthographic()
  .clipAngle(90)
  .translate([16, 16])
  .scale(15)
  .rotate([-10, -25]);
const globeLandPath =
  geoPath(globeProjection)({
    type: "FeatureCollection",
    features: countryFeatures,
  }) ?? "";

function getContinent(region?: string): Continent | undefined {
  switch (region?.trim().toLocaleLowerCase("pt-PT")) {
    case "europe":
    case "europa":
      return "europe";
    case "asia":
    case "ásia":
      return "asia";
    case "americas":
    case "america":
    case "américas":
    case "américa":
      return "america";
    case "africa":
    case "áfrica":
      return "africa";
    case "oceania":
    case "oceânia":
      return "oceania";
    default:
      return undefined;
  }
}

function buildContinentIconPaths(
  results: Record<string, CountryLoadResult>,
): ContinentIconPaths {
  const featuresByContinent: Record<Continent, typeof countryFeatures> = {
    europe: [],
    asia: [],
    america: [],
    africa: [],
    oceania: [],
  };

  countryFeatures.forEach((country) => {
    const numericCode =
      country.id === undefined ? "" : String(country.id).padStart(3, "0");
    const countryName =
      typeof country.properties?.name === "string"
        ? country.properties.name
        : "";
    const result = results[numericCode];
    const continent =
      featuredContinents[countryName] ??
      (result?.status === "success" ? getContinent(result.details.region) : undefined);

    if (continent) {
      featuresByContinent[continent].push(country);
    }
  });

  return Object.fromEntries(
    Object.entries(featuresByContinent).map(([continent, features]) => {
      if (features.length === 0) {
        return [continent, []];
      }

      const featureCollection = { type: "FeatureCollection" as const, features };
      const projection = geoNaturalEarth1().fitSize([36, 32], featureCollection);
      const pathGenerator = geoPath(projection);
      const paths = features
        .map((feature) => pathGenerator(feature))
        .filter((path): path is string => path !== null);

      return [continent, paths];
    }),
  ) as ContinentIconPaths;
}

function EuropeanUnionIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="15" fill="#003399" />
      {Array.from({ length: 12 }, (_, index) => {
        const angle = (index * Math.PI) / 6 - Math.PI / 2;
        return (
          <circle
            cx={16 + Math.cos(angle) * 9}
            cy={16 + Math.sin(angle) * 9}
            fill="#ffcc00"
            key={index}
            r="1"
          />
        );
      })}
    </svg>
  );
}

function LotusIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32">
      <path d="M16 3c-4 5-5 10 0 16 5-6 4-11 0-16Z" fill="#e63865" />
      <path d="M14 19C8 17 5 13 5 8c6 1 10 4 12 9Z" fill="#f05270" />
      <path d="M18 19c6-2 9-6 9-11-6 1-10 4-12 9Z" fill="#c92659" />
      <path d="M14 20c-5 0-8-2-10-5 5-1 10 0 13 3Z" fill="#ef6a7c" />
      <path d="M18 20c5 0 8-2 10-5-5-1-10 0-13 3Z" fill="#de3e68" />
      <path d="M8 24c3-2 5-2 8-2s5 0 8 2l-2 3H10Z" fill="#438f78" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32">
      <circle className="destination-globe-sphere" cx="16" cy="16" r="15" />
      <path className="destination-globe-land" d={globeLandPath} />
    </svg>
  );
}

function KangarooIcon() {
  return (
    <span className="destination-continent-kangaroo" aria-hidden="true">
      🦘
    </span>
  );
}

function ContinentIcon({
  continent,
  paths,
}: {
  continent: ContinentFilter;
  paths: ContinentIconPaths | null;
}) {
  if (continent === "all") {
    return <GlobeIcon />;
  }

  if (continent === "europe") {
    return <EuropeanUnionIcon />;
  }

  if (continent === "asia") {
    return <LotusIcon />;
  }

  if (continent === "oceania") {
    return <KangarooIcon />;
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 36 32">
      {(paths?.[continent] ?? []).map((path, index) => (
        <path d={path} fill="currentColor" key={`${continent}-${index}`} />
      ))}
    </svg>
  );
}

function formatPopulation(population: number) {
  return new Intl.NumberFormat("pt-PT", {
    notation: "compact",
    compactDisplay: "long",
    maximumFractionDigits: 1,
  }).format(population);
}

export default function DestinationsPage() {
  const favorites = useFavorites();
  const [countryResults, setCountryResults] = useState<
    Record<string, CountryLoadResult>
  >({});
  const countryResultsRef = useRef<Record<string, CountryLoadResult>>({});
  const [countriesLoaded, setCountriesLoaded] = useState(false);
  const [continentIconPaths, setContinentIconPaths] =
    useState<ContinentIconPaths | null>(null);
  const [page, setPage] = useState(1);
  const [continent, setContinent] = useState<ContinentFilter>("all");
  const gridRef = useRef<HTMLDivElement>(null);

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
          const result: CountryLoadResult = { status: "success", details };
          countryResultsRef.current[country.numericCode] = result;
          setCountryResults((current) => ({
            ...current,
            [country.numericCode]: result,
          }));
        } catch {
          if (controller.signal.aborted) {
            return;
          }

          countryResultsRef.current[country.numericCode] = { status: "error" };
          setCountryResults((current) => ({
            ...current,
            [country.numericCode]: { status: "error" },
          }));
        }
      }
    }

    const workers = Math.min(8, otherCountries.length);
    void Promise.all(
      Array.from({ length: workers }, () => loadCountryDetails()),
    ).then(() => {
      if (!controller.signal.aborted) {
        setContinentIconPaths(
          buildContinentIconPaths(countryResultsRef.current),
        );
        setCountriesLoaded(true);
      }
    });

    return () => controller.abort();
  }, []);

  const featuredCards: DestinationCardData[] = destinations.map(
    ({ countryName, description, flagImage, image, location, name, population }) => ({
      key: countryName,
      name,
      image,
    continent: featuredContinents[countryName],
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
    const image = countryImageUrls[country.numericCode] ?? "";

    if (!result) {
      return {
        key: country.numericCode,
        name,
        image,
        status: "loading",
      };
    }

    if (result.status === "error") {
      return {
        key: country.numericCode,
        name,
        image,
        status: "error",
      };
    }

    const { details } = result;

    return {
      key: country.numericCode,
      name,
      image,
      flagImage: `https://flagcdn.com/w80/${details.alpha2Code.toLowerCase()}.png`,
      continent: getContinent(details.region),
      location: details.capital
        ? `${details.capital}, ${name}`
        : `Capital não disponível, ${name}`,
      population:
        details.population === undefined
          ? "População não disponível"
          : `~ ${formatPopulation(details.population)}`,
      status: "ready",
    };
  });

  const allCards = [...featuredCards, ...countryCards].sort(
    (left, right) =>
      left.name.localeCompare(right.name, "pt-PT", { sensitivity: "base" }) ||
      left.key.localeCompare(right.key),
  );
  const groupedCards =
    continent === "all"
      ? allCards
      : allCards.filter((destination) => destination.continent === continent);
  const visibleCards = groupedCards.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );
  function changeContinent(nextContinent: ContinentFilter) {
    setContinent(nextContinent);
    setPage(1);
  }

  function changePage(nextPage: number) {
    setPage(nextPage);
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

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

      <div
        className="destination-continent-filters"
        role="group"
        aria-label="Filtrar por continente"
      >
        {continentFilters.map((filter) => (
          <button
            type="button"
            className="destination-continent-button"
            key={filter.id}
            aria-pressed={continent === filter.id}
            onClick={() => changeContinent(filter.id)}
          >
            <span className="destination-continent-icon">
              <ContinentIcon
                continent={filter.id}
                paths={continentIconPaths}
              />
            </span>
            {filter.label}
          </button>
        ))}
      </div>

      <div className="destination-showcase-grid" ref={gridRef}>
        {visibleCards.map((destination) => (
          <DestinationCard
            destination={destination}
            isFavorite={favorites.isFavorite(destination.key)}
            key={destination.key}
            onToggleFavorite={favorites.toggleFavorite}
          />
        ))}
      </div>
      {groupedCards.length === 0 && (
        <p className="destination-empty-state" role="status">
          {countriesLoaded
            ? "Não foi possível carregar destinos deste continente."
            : "A carregar destinos deste continente..."}
        </p>
      )}
      <Pagination
        ariaLabel="Paginação dos destinos"
        page={page}
        pageSize={ITEMS_PER_PAGE}
        total={groupedCards.length}
        onChange={changePage}
      />
    </PageSection>
  );
}
