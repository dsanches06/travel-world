import {
  ArrowRight,
  Cloud,
  CloudRain,
  Compass,
  Coins,
  Globe2,
  MapPin,
  Search,
  Star,
  Sun,
  Users,
  X,
} from "lucide-react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Link } from "react-router";
import { createPortal } from "react-dom";
import {
  resolveCountrySearch,
  searchCountries,
  type CountrySearchOption,
} from "../data/countrySearch";
import { destinations } from "../data/destinations";
import { islandGroupDetails } from "../data/islandGroupDetails";
import PageSection from "../components/ui/PageSection";
import WorldMap from "../components/ui/WorldMap";
import {
  getCountryByNumericCode,
  type CountryCurrency,
  type CountryDetails,
} from "../services/countryService";
import {
  getCurrentWeather,
  type CurrentWeather,
} from "../services/weatherService";

const flightRoute =
  "M8 78 C 28 36, 54 18, 86 39 C 113 58, 137 81, 163 58 C 190 35, 213 12, 244 21";

type CountryWeatherState =
  | { numericCode: string; status: "loading" }
  | { numericCode: string; status: "success"; weather: CurrentWeather }
  | { numericCode: string; status: "error"; message: string };

type CountryCardPosition = {
  left: number;
  top: number;
  arrowLeft: number;
  placement: "above" | "below";
};

function getCurrencyLabel(currencies: CountryCurrency[]) {
  if (!currencies.length) {
    return "Não informado";
  }

  return currencies
    .map(
      ({ code, name, symbol }) =>
        `${name} (${code})${symbol ? ` · ${symbol}` : ""}`,
    )
    .join(", ");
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
  const [countryWeather, setCountryWeather] =
    useState<CountryWeatherState | null>(null);
  const [countryCardPosition, setCountryCardPosition] =
    useState<CountryCardPosition | null>(null);
  const [countryQuery, setCountryQuery] = useState("");
  const [countryFilterQuery, setCountryFilterQuery] = useState("");
  const [countrySearchError, setCountrySearchError] = useState<string | null>(
    null,
  );
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [activeCountryOption, setActiveCountryOption] = useState(-1);
  const [countryDropdownPosition, setCountryDropdownPosition] = useState({
    left: 0,
    top: 0,
    width: 0,
    maxHeight: 240,
  });
  const countrySearchFormRef = useRef<HTMLFormElement>(null);
  const countryDropdownRef = useRef<HTMLDivElement>(null);
  const countryInfoCardRef = useRef<HTMLElement>(null);
  const countryOptions = searchCountries(countryFilterQuery);
  const selectedIslandDetails = selectedIslandName
    ? islandGroupDetails[selectedIslandName]
    : null;
  const selectedCountryWeather =
    selectedNumericCode &&
    countryWeather?.numericCode === selectedNumericCode
      ? countryWeather
      : null;
  const selectedCountryCode =
    selectedIslandDetails?.countryCode ?? selectedCountry?.alpha2Code;
  const selectedCountryFlag = selectedCountryCode
    ? `https://flagcdn.com/w80/${selectedCountryCode.toLowerCase()}.png`
    : null;
  const WeatherIcon =
    selectedCountryWeather?.status === "success"
      ? selectedCountryWeather.weather.kind === "rain"
        ? CloudRain
        : selectedCountryWeather.weather.kind === "clear" &&
            selectedCountryWeather.weather.isDay
          ? Sun
          : Cloud
      : Cloud;
  const countryInfoCardStyle = countryCardPosition
    ? ({
        left: countryCardPosition.left,
        top: countryCardPosition.top,
        "--country-info-arrow-left": `${countryCardPosition.arrowLeft}px`,
      } as CSSProperties)
    : undefined;
  const weatherRow = (
    <div>
      <dt>
        <Cloud aria-hidden="true" size={15} />
        Meteorologia
      </dt>
      <dd
        className="country-info-weather-value"
        role={
          selectedCountryWeather?.status === "loading" ||
          !selectedCountryWeather
            ? "status"
            : undefined
        }
        title={
          selectedCountryWeather?.status === "error"
            ? selectedCountryWeather.message
            : undefined
        }
      >
        {selectedCountryWeather?.status === "success" ? (
          <span>
            <WeatherIcon aria-hidden="true" size={15} />
            {new Intl.NumberFormat("pt-PT", {
              maximumFractionDigits: 1,
            }).format(selectedCountryWeather.weather.temperature)}
            °C · {selectedCountryWeather.weather.condition}
          </span>
        ) : selectedCountryWeather?.status === "error" ? (
          "Indisponível"
        ) : (
          "A carregar..."
        )}
      </dd>
    </div>
  );

  const updateCountryDropdownPosition = () => {
    const form = countrySearchFormRef.current;

    if (!form) {
      return;
    }

    const bounds = form.getBoundingClientRect();
    const width = Math.min(bounds.width, window.innerWidth - 16);

    setCountryDropdownPosition({
      left: Math.max(8, Math.min(bounds.left, window.innerWidth - width - 8)),
      top: bounds.bottom + 6,
      width,
      maxHeight: Math.max(
        80,
        Math.min(280, window.innerHeight - bounds.bottom - 12),
      ),
    });
  };

  useEffect(() => {
    if (!isCountryDropdownOpen) {
      return;
    }

    const syncPosition = () => updateCountryDropdownPosition();
    window.addEventListener("resize", syncPosition);
    window.addEventListener("scroll", syncPosition, true);

    return () => {
      window.removeEventListener("resize", syncPosition);
      window.removeEventListener("scroll", syncPosition, true);
    };
  }, [isCountryDropdownOpen]);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) {
        return;
      }

      if (
        countrySearchFormRef.current?.contains(event.target) ||
        countryDropdownRef.current?.contains(event.target)
      ) {
        return;
      }

      setIsCountryDropdownOpen(false);
      setActiveCountryOption(-1);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  useEffect(() => {
    if (!selectedNumericCode) {
      return;
    }

    const controller = new AbortController();
    const loadWeather = (
      city: string,
      countryCode: string,
      numericCode: string,
    ) => {
      void getCurrentWeather(city, countryCode, controller.signal)
        .then((weather) => {
          if (!controller.signal.aborted) {
            setCountryWeather({
              numericCode,
              status: "success",
              weather,
            });
          }
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) {
            return;
          }

          setCountryWeather({
            numericCode,
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "Não foi possível carregar a meteorologia.",
          });
        });
    };

    if (selectedIslandDetails) {
      loadWeather(
        selectedIslandDetails.weatherCity,
        selectedIslandDetails.countryCode,
        selectedNumericCode,
      );
      return () => controller.abort();
    }

    void getCountryByNumericCode(selectedNumericCode, controller.signal)
      .then((country) => {
        if (controller.signal.aborted) {
          return;
        }

        setSelectedCountry(country);

        if (!country.capital) {
          setCountryWeather({
            numericCode: country.numericCode,
            status: "error",
            message: "Este país não tem uma capital registada.",
          });
          return;
        }

        setCountryWeather({
          numericCode: country.numericCode,
          status: "loading",
        });
        loadWeather(
          country.capital,
          country.alpha2Code,
          country.numericCode,
        );
      })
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
  }, [selectedIslandDetails, selectedIslandName, selectedNumericCode]);

  useLayoutEffect(() => {
    const section = document.getElementById("inicio");
    const card = countryInfoCardRef.current;
    let animationFrame = 0;

    const updatePosition = () => {
      if (
        !selectedNumericCode ||
        !section ||
        !card ||
        window.matchMedia("(max-width: 680px)").matches
      ) {
        setCountryCardPosition(null);
        return;
      }

      const sectionBounds = section.getBoundingClientRect();
      let pointX: number;
      let pointY: number;

      if (selectedIslandName) {
        const islandBounds = Array.from(
          section.querySelectorAll<SVGPathElement>(
            ".world-map path[data-island-group]",
          ),
        )
          .filter((path) => path.dataset.islandGroup === selectedIslandName)
          .map((path) => path.getBoundingClientRect())
          .filter((bounds) => bounds.width > 0 && bounds.height > 0);

        if (!islandBounds.length) {
          setCountryCardPosition(null);
          return;
        }

        const left = Math.min(...islandBounds.map((bounds) => bounds.left));
        const right = Math.max(...islandBounds.map((bounds) => bounds.right));
        const top = Math.min(...islandBounds.map((bounds) => bounds.top));
        const bottom = Math.max(...islandBounds.map((bounds) => bounds.bottom));
        pointX = (left + right) / 2;
        pointY = (top + bottom) / 2;
      } else {
        const path = section.querySelector<SVGPathElement>(
          `.world-map path[data-numeric-code="${selectedNumericCode}"]`,
        );
        const map = path?.ownerSVGElement;
        const matrix = path?.getScreenCTM();

        if (!path || !map || !matrix) {
          setCountryCardPosition(null);
          return;
        }

        const pathBounds = path.getBBox();
        const point = map.createSVGPoint();
        point.x = pathBounds.x + pathBounds.width / 2;
        point.y = pathBounds.y + pathBounds.height / 2;
        const countryPoint = point.matrixTransform(matrix);
        pointX = countryPoint.x;
        pointY = countryPoint.y;
      }

      const cardBounds = card.getBoundingClientRect();
      const cardWidth = cardBounds.width || 330;
      const cardHeight = cardBounds.height || 200;
      const left = Math.max(
        12,
        Math.min(
          pointX - sectionBounds.left - cardWidth / 2,
          sectionBounds.width - cardWidth - 12,
        ),
      );
      let top = pointY - sectionBounds.top + 16;
      let placement: CountryCardPosition["placement"] = "below";

      if (top + cardHeight > sectionBounds.height - 12) {
        top = pointY - sectionBounds.top - cardHeight - 16;
        placement = "above";
      }

      top = Math.max(
        12,
        Math.min(top, sectionBounds.height - cardHeight - 12),
      );

      const arrowLeft = Math.max(
        24,
        Math.min(pointX - sectionBounds.left - left, cardWidth - 24),
      );

      setCountryCardPosition((current) => {
        if (
          current &&
          Math.abs(current.left - left) < 1 &&
          Math.abs(current.top - top) < 1 &&
          Math.abs(current.arrowLeft - arrowLeft) < 1 &&
          current.placement === placement
        ) {
          return current;
        }

        return { left, top, arrowLeft, placement };
      });
    };

    const schedulePositionUpdate = () => {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(updatePosition);
    };

    schedulePositionUpdate();

    if (
      !selectedNumericCode ||
      !section ||
      !card ||
      window.matchMedia("(max-width: 680px)").matches
    ) {
      return () => cancelAnimationFrame(animationFrame);
    }

    const path = selectedIslandName
      ? Array.from(
          section.querySelectorAll<SVGPathElement>(
            ".world-map path[data-island-group]",
          ),
        ).find((island) => island.dataset.islandGroup === selectedIslandName)
      : section.querySelector<SVGPathElement>(
          `.world-map path[data-numeric-code="${selectedNumericCode}"]`,
        );
    const mapGroup = path?.parentElement;
    const resizeObserver = new ResizeObserver(schedulePositionUpdate);
    resizeObserver.observe(section);
    resizeObserver.observe(card);
    const mapObserver = new MutationObserver(schedulePositionUpdate);

    if (mapGroup) {
      mapObserver.observe(mapGroup, {
        attributes: true,
        attributeFilter: ["transform"],
      });
    }

    window.addEventListener("resize", schedulePositionUpdate);

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      mapObserver.disconnect();
      window.removeEventListener("resize", schedulePositionUpdate);
    };
  }, [
    countryError,
    countryLoading,
    countryWeather,
    selectedCountry,
    selectedIslandName,
    selectedNumericCode,
  ]);

  const handleCountrySelect = (
    numericCode: string,
    islandName?: string,
  ) => {
    const selectedLocationName = islandName ?? null;
    const hasSpecificIslandDetails = Boolean(
      selectedLocationName && islandGroupDetails[selectedLocationName],
    );
    const shouldLoadCountry = !hasSpecificIslandDetails;

    if (
      numericCode === selectedNumericCode &&
      selectedLocationName === selectedIslandName
    ) {
      setSelectedNumericCode(null);
      setSelectedIslandName(null);
      setSelectedCountry(null);
      setCountryError(null);
      setCountryWeather(null);
      setCountryLoading(false);
      return;
    }

    setSelectedIslandName(selectedLocationName);

    if (numericCode === selectedNumericCode) {
      setSelectedCountry(null);
      setCountryError(null);
      setCountryWeather(null);
      setCountryLoading(shouldLoadCountry);
      return;
    }

    setSelectedCountry(null);
    setCountryError(null);
    setCountryWeather(null);
    setCountryLoading(shouldLoadCountry);
    setSelectedNumericCode(numericCode);
  };

  const selectCountryFromSearch = (country: CountrySearchOption) => {
    setCountryQuery(country.name);
    setCountryFilterQuery("");
    setCountrySearchError(null);
    setIsCountryDropdownOpen(false);
    setActiveCountryOption(-1);

    if (country.numericCode === selectedNumericCode) {
      setSelectedIslandName(null);

      if (selectedIslandName) {
        setSelectedCountry(null);
        setCountryError(null);
        setCountryWeather(null);
        setCountryLoading(true);
      }

      return;
    }

    setSelectedIslandName(null);
    setSelectedCountry(null);
    setCountryError(null);
    setCountryWeather(null);
    setCountryLoading(true);
    setSelectedNumericCode(country.numericCode);
  };

  const handleCountrySearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const match = resolveCountrySearch(countryQuery);

    if (!match) {
      setCountrySearchError(
        countryQuery.trim()
          ? "Escolha um país da lista ou escreva o nome completo."
          : "Não foi encontrado nenhum país com esse nome.",
      );
      return;
    }

    selectCountryFromSearch(match);
  };

  const handleCountrySearchKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setIsCountryDropdownOpen(true);
      updateCountryDropdownPosition();
      setActiveCountryOption((current) => {
        if (!countryOptions.length) {
          return -1;
        }

        if (event.key === "ArrowDown") {
          return (current + 1) % countryOptions.length;
        }

        return current <= 0 ? countryOptions.length - 1 : current - 1;
      });
    } else if (event.key === "Escape") {
      setIsCountryDropdownOpen(false);
      setActiveCountryOption(-1);
    } else if (
      event.key === "Enter" &&
      isCountryDropdownOpen &&
      activeCountryOption >= 0
    ) {
      const country = countryOptions[activeCountryOption];

      if (country) {
        event.preventDefault();
        selectCountryFromSearch(country);
      }
    }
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
          selectedIslandName={selectedIslandName}
          onCountrySelect={handleCountrySelect}
        />
        <div className="hero-content">
          <p className="hero-description">
            Explore países, conheça bandeiras e planeie a sua próxima viagem!
          </p>
          <form
            className="country-search-form"
            onBlur={(event) => {
              const nextTarget = event.relatedTarget;

              if (
                nextTarget instanceof Node &&
                event.currentTarget.contains(nextTarget)
              ) {
                return;
              }

              setIsCountryDropdownOpen(false);
              setActiveCountryOption(-1);
            }}
            onSubmit={handleCountrySearch}
            ref={countrySearchFormRef}
            role="search"
          >
            <Search aria-hidden="true" size={18} />
            <input
              aria-label="Pesquisar país"
              aria-activedescendant={
                activeCountryOption >= 0
                  ? `country-option-${countryOptions[activeCountryOption]?.numericCode}`
                  : undefined
              }
              aria-autocomplete="list"
              aria-controls="country-search-options"
              aria-expanded={isCountryDropdownOpen}
              autoComplete="off"
              onFocus={() => {
                setIsCountryDropdownOpen(true);
                updateCountryDropdownPosition();
              }}
              onClick={() => {
                setIsCountryDropdownOpen(true);
                updateCountryDropdownPosition();
              }}
              onChange={(event) => {
                setCountryQuery(event.target.value);
                setCountryFilterQuery(event.target.value);
                setCountrySearchError(null);
                setActiveCountryOption(-1);
                setIsCountryDropdownOpen(true);
              }}
              onKeyDown={handleCountrySearchKeyDown}
              placeholder="Pesquisar país..."
              role="combobox"
              value={countryQuery}
            />
            <button type="submit" aria-label="Pesquisar país">
              <ArrowRight aria-hidden="true" size={17} />
            </button>
          </form>
          {isCountryDropdownOpen &&
            createPortal(
              <div
                className="country-search-dropdown"
                id="country-search-options"
                ref={countryDropdownRef}
                role="listbox"
                style={countryDropdownPosition}
              >
                {countryOptions.length ? (
                  countryOptions.map((country, index) => (
                    <div
                      aria-selected={activeCountryOption === index}
                      className="country-search-option"
                      id={`country-option-${country.numericCode}`}
                      key={country.numericCode}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => selectCountryFromSearch(country)}
                      role="option"
                    >
                      {country.name}
                    </div>
                  ))
                ) : (
                  <p className="country-search-empty" role="status">
                    Nenhum país encontrado.
                  </p>
                )}
              </div>,
              document.body,
            )}
          {countrySearchError && (
            <p className="country-search-error" role="alert">
              {countrySearchError}
            </p>
          )}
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
          <aside
            aria-live="polite"
            className="country-info-card"
            data-placement={countryCardPosition?.placement}
            ref={countryInfoCardRef}
            style={countryInfoCardStyle}
          >
            <button
              className="country-info-close"
              type="button"
              aria-label="Fechar informações do país"
              onClick={() => {
                setSelectedNumericCode(null);
                setSelectedIslandName(null);
                setSelectedCountry(null);
                setCountryError(null);
                setCountryWeather(null);
                setCountryLoading(false);
              }}
            >
              <X aria-hidden="true" size={18} />
            </button>
            {countryLoading && <p role="status">A carregar informações...</p>}
            {countryError && <p role="alert">{countryError}</p>}
            {(selectedIslandDetails || selectedCountry) && (
              <>
                <div className="country-info-heading">
                  {selectedCountryFlag && (
                    <img
                      alt=""
                      aria-hidden="true"
                      className="country-info-flag"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      src={selectedCountryFlag}
                    />
                  )}
                  <div>
                    <h2>{selectedIslandName ?? selectedCountry?.name}</h2>
                    <p>
                      {selectedIslandDetails?.countryName ??
                        selectedCountry?.alpha2Code}
                    </p>
                  </div>
                </div>
                {selectedIslandDetails ? (
                  <>
                    <dl className="country-info-details">
                      <div>
                        <dt>
                          <MapPin aria-hidden="true" size={15} />
                          {selectedIslandDetails.capitalLabel}
                        </dt>
                        <dd>{selectedIslandDetails.capitals}</dd>
                      </div>
                      <div>
                        <dt>
                          <Globe2 aria-hidden="true" size={15} />
                          Área
                        </dt>
                        <dd>
                          {new Intl.NumberFormat("pt-PT", {
                            maximumFractionDigits: 2,
                          }).format(selectedIslandDetails.areaKm2)}{" "}
                          km²
                        </dd>
                      </div>
                      <div>
                        <dt>
                          <Users aria-hidden="true" size={15} />
                          População ({selectedIslandDetails.populationYear})
                        </dt>
                        <dd>
                          {new Intl.NumberFormat("pt-PT").format(
                            selectedIslandDetails.population,
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt>
                          <Coins aria-hidden="true" size={15} />
                          Moeda
                        </dt>
                        <dd>{selectedIslandDetails.currency}</dd>
                      </div>
                      {weatherRow}
                    </dl>
                  </>
                ) : (
                  <dl className="country-info-details">
                    <div>
                      <dt>
                        <MapPin aria-hidden="true" size={15} />
                        Capital
                      </dt>
                      <dd>{selectedCountry?.capital || "Não informado"}</dd>
                    </div>
                    <div>
                      <dt>
                        <Globe2 aria-hidden="true" size={15} />
                        Região
                      </dt>
                      <dd>{selectedCountry?.region || "Não informado"}</dd>
                    </div>
                    <div>
                      <dt>
                        <Users aria-hidden="true" size={15} />
                        População
                      </dt>
                      <dd>
                        {selectedCountry?.population === undefined
                          ? "Não informado"
                          : new Intl.NumberFormat("pt-PT").format(
                              selectedCountry.population,
                            )}
                      </dd>
                    </div>
                    <div>
                      <dt>
                        <Coins aria-hidden="true" size={15} />
                        Moeda
                      </dt>
                      <dd>
                        {getCurrencyLabel(selectedCountry?.currencies ?? [])}
                      </dd>
                    </div>
                    {weatherRow}
                  </dl>
                )}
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
              {destinations.map(({ flagImage, name }) => (
                <div className="popular-item" key={name}>
                  <img
                    className="popular-thumb"
                    src={flagImage}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                  <span className="popular-label">{name}</span>
                </div>
              ))}
            </div>
          </aside>
          <div
            className="destination-carousel"
            role="region"
            aria-label="Destinos populares"
            aria-roledescription="carrossel"
          >
            <div className="destination-grid">
              {[false, true].map((isClone) => (
                <div
                  className="destination-carousel-group"
                  key={isClone ? "clone" : "destinations"}
                  aria-hidden={isClone}
                >
                  {destinations.map(
                    ({ description, flagImage, image, name }, index) => (
                      <article
                        className={`destination-card destination-card-${index + 1}`}
                        key={name}
                        aria-label={`Destino popular: ${name}`}
                      >
                        <img
                          className="destination-card-photo"
                          src={image}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                        <div className="destination-card-content">
                          <div className="destination-card-heading">
                            <img
                              className="destination-card-flag"
                              src={flagImage}
                              alt=""
                              aria-hidden="true"
                              loading="lazy"
                              decoding="async"
                            />
                            <h3 className="destination-card-name">{name}</h3>
                          </div>
                          <p className="destination-card-description">
                            {description}
                          </p>
                        </div>
                      </article>
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </PageSection>
    </>
  );
}
