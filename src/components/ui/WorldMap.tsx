import { useEffect, useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoOrthographic, geoPath } from "d3-geo";
import macaronesiaData from "../../data/macaronesia-islands.json";
import { countryFeatures } from "../../data/worldCountries";

type IslandFeature = {
  type: "Feature";
  id: string;
  properties: {
    numericCode: string;
    countryName: string;
    islandGroup: string;
  };
  geometry: {
    type: "Polygon";
    coordinates: number[][][];
  };
};

const islandFeatures = macaronesiaData.features as IslandFeature[];
const mapWidth = 1536;
const mapHeight = 768;
const projection = geoNaturalEarth1().fitSize([mapWidth, mapHeight], {
  type: "FeatureCollection",
  features: countryFeatures,
});
const pathGenerator = geoPath(projection);
const countryColors = [
  "#f5df3c",
  "#5bc66b",
  "#f4a13b",
  "#ee7785",
  "#39b5a2",
  "#92ce3f",
  "#9c77bd",
  "#f3ce62",
  "#57b6dc",
  "#df927a",
  "#75b788",
  "#e9ab4e",
  "#8babc8",
  "#c6a45e",
];
const countryColorOverrides: Record<string, string> = {
  "032": "#48b6a8",
  "036": "#ffda3f",
  "076": "#ffed55",
  "124": "#5bc66b",
  "156": "#f4a13b",
  "356": "#58bd52",
  "392": "#ee7785",
  "484": "#f4a13b",
  "643": "#ffda3f",
  "840": "#e6e83d",
};

function getCountryFill(numericCode: string, index: number) {
  return (
    countryColorOverrides[numericCode] ??
    countryColors[
      (index * 7 + Number(numericCode)) % countryColors.length
    ]
  );
}

type WorldMapProps = {
  selectedNumericCode: string | null;
  selectedIslandName: string | null;
  onCountrySelect: (numericCode: string, islandName?: string) => void;
};

const globeSize = 700;
const globeRadius = 326;

function MobileGlobe({
  selectedNumericCode,
  selectedIslandName,
  onCountrySelect,
}: WorldMapProps) {
  const countryPathRefs = useRef<Array<SVGPathElement | null>>([]);
  const islandPathRefs = useRef<Array<SVGPathElement | null>>([]);
  const projection = useMemo(
    () =>
      geoOrthographic()
        .clipAngle(90)
        .translate([globeSize / 2, globeSize / 2])
        .scale(globeRadius)
        .rotate([-10, -25]),
    [],
  );
  const globePathGenerator = useMemo(
    () => geoPath(projection),
    [projection],
  );

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 680px)");
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let animationFrame = 0;
    let lastFrameTime: number | null = null;

    const animate = (timestamp: number) => {
      if (lastFrameTime === null) {
        lastFrameTime = timestamp;
      }

      const elapsed = timestamp - lastFrameTime;

      if (elapsed >= 50) {
        const [longitude, latitude, roll] = projection.rotate();
        projection.rotate([longitude + elapsed * 0.004, latitude, roll]);

        countryFeatures.forEach((country, index) => {
          const element = countryPathRefs.current[index];

          if (element) {
            const path = globePathGenerator(country) ?? "";
            element.setAttribute("d", path);
            element.setAttribute("tabindex", path ? "0" : "-1");
          }
        });

        islandFeatures.forEach((island, index) => {
          const element = islandPathRefs.current[index];

          if (element) {
            const path = globePathGenerator(island) ?? "";
            element.setAttribute("d", path);
            element.setAttribute("tabindex", path ? "0" : "-1");
          }
        });

        lastFrameTime = timestamp;
      }

      animationFrame = requestAnimationFrame(animate);
    };

    const syncAnimation = () => {
      cancelAnimationFrame(animationFrame);
      lastFrameTime = null;

      if (
        mobileQuery.matches &&
        !reducedMotionQuery.matches &&
        selectedNumericCode === null
      ) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    syncAnimation();
    mobileQuery.addEventListener("change", syncAnimation);
    reducedMotionQuery.addEventListener("change", syncAnimation);

    return () => {
      cancelAnimationFrame(animationFrame);
      mobileQuery.removeEventListener("change", syncAnimation);
      reducedMotionQuery.removeEventListener("change", syncAnimation);
    };
  }, [globePathGenerator, projection, selectedNumericCode]);

  return (
    <div className="mobile-globe">
      <svg
        className="mobile-globe-svg"
        viewBox={`0 0 ${globeSize} ${globeSize}`}
        role="group"
        aria-label="Globo terrestre interativo"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <clipPath id="mobile-globe-clip">
            <circle
              cx={globeSize / 2}
              cy={globeSize / 2}
              r={globeRadius}
            />
          </clipPath>
          <radialGradient id="mobile-globe-ocean" cx="32%" cy="26%" r="78%">
            <stop offset="0%" stopColor="#4e99db" />
            <stop offset="58%" stopColor="#00549b" />
            <stop offset="100%" stopColor="#00325f" />
          </radialGradient>
          <radialGradient id="mobile-globe-shading" cx="32%" cy="26%" r="78%">
            <stop offset="50%" stopColor="#00325f" stopOpacity="0" />
            <stop offset="82%" stopColor="#00325f" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#00325f" stopOpacity="0.4" />
          </radialGradient>
        </defs>
        <circle
          className="mobile-globe-ocean"
          cx={globeSize / 2}
          cy={globeSize / 2}
          r={globeRadius}
          fill="url(#mobile-globe-ocean)"
        />
        <g clipPath="url(#mobile-globe-clip)">
          {countryFeatures.map((country, index) => {
            const numericCode =
              country.id === undefined
                ? ""
                : String(country.id).padStart(3, "0");

            if (!/^\d{1,3}$/.test(numericCode)) {
              return null;
            }

            const countryName =
              typeof country.properties?.name === "string"
                ? country.properties.name
                : `País ${numericCode}`;
            const path = globePathGenerator(country) ?? "";
            const isSelected =
              selectedNumericCode === numericCode && selectedIslandName === null;

            return (
              <path
                aria-label={`Selecionar ${countryName}`}
                aria-pressed={isSelected}
                className={`world-map-country mobile-globe-country${isSelected ? " is-selected" : ""}`}
                data-numeric-code={numericCode}
                d={path}
                fill={getCountryFill(numericCode, index)}
                key={numericCode}
                onClick={() => onCountrySelect(numericCode)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onCountrySelect(numericCode);
                  }
                }}
                ref={(element) => {
                  countryPathRefs.current[index] = element;
                }}
                role="button"
                tabIndex={path ? 0 : -1}
              />
            );
          })}
          {islandFeatures.map((island, index) => {
            const { numericCode, islandGroup } = island.properties;
            const isSelected =
              selectedNumericCode === numericCode &&
              (selectedIslandName === null ||
                selectedIslandName === islandGroup);
            const countryIndex = countryFeatures.findIndex(
              (country) =>
                String(country.id).padStart(3, "0") === numericCode,
            );
            const path = globePathGenerator(island) ?? "";

            return (
              <path
                aria-label={`Selecionar ${islandGroup}`}
                aria-pressed={isSelected}
                className={`world-map-country mobile-globe-country${isSelected ? " is-selected" : ""}`}
                data-numeric-code={numericCode}
                d={path}
                fill={getCountryFill(
                  numericCode,
                  countryIndex < 0 ? countryFeatures.length : countryIndex,
                )}
                key={`${numericCode}-${index}`}
                onClick={() => onCountrySelect(numericCode, islandGroup)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onCountrySelect(numericCode, islandGroup);
                  }
                }}
                ref={(element) => {
                  islandPathRefs.current[index] = element;
                }}
                role="button"
                tabIndex={path ? 0 : -1}
              />
            );
          })}
        </g>
        <circle
          className="mobile-globe-shading"
          cx={globeSize / 2}
          cy={globeSize / 2}
          r={globeRadius}
          fill="url(#mobile-globe-shading)"
          pointerEvents="none"
        />
        <circle
          className="mobile-globe-rim"
          cx={globeSize / 2}
          cy={globeSize / 2}
          r={globeRadius}
          fill="none"
          pointerEvents="none"
        />
      </svg>
    </div>
  );
}

export default function WorldMap({
  selectedNumericCode,
  selectedIslandName,
  onCountrySelect,
}: WorldMapProps) {
  const [zoom, setZoom] = useState(1);
  const [isCountryHovered, setIsCountryHovered] = useState(false);
  const cursorTargetRef = useRef<HTMLSpanElement>(null);

  return (
    <div
      className={`world-map-layer${isCountryHovered ? " has-country-hover" : ""}`}
      onPointerLeave={() => setIsCountryHovered(false)}
      onPointerMove={(event) => {
        const target = cursorTargetRef.current;

        if (target) {
          const bounds = event.currentTarget.getBoundingClientRect();
          target.style.left = `${event.clientX - bounds.left}px`;
          target.style.top = `${event.clientY - bounds.top}px`;
        }
      }}
    >
      <svg
        className="world-map"
        viewBox={`0 0 ${mapWidth} ${mapHeight}`}
        role="group"
        aria-label="Mapa-múndi interativo"
        preserveAspectRatio="xMidYMid meet"
      >
        <g
          transform={`translate(${mapWidth / 2} ${mapHeight / 2}) scale(${zoom}) translate(${-mapWidth / 2} ${-mapHeight / 2})`}
        >
          {countryFeatures.map((country, index) => {
            const numericCode =
              country.id === undefined
                ? ""
                : String(country.id).padStart(3, "0");

            if (!/^\d{1,3}$/.test(numericCode)) {
              return null;
            }

            const countryName =
              typeof country.properties?.name === "string"
                ? country.properties.name
                : `País ${numericCode}`;
            const path = pathGenerator(country);
            const isSelected =
              selectedNumericCode === numericCode && selectedIslandName === null;

            if (!path) {
              return null;
            }

            return (
              <path
                aria-label={`Selecionar ${countryName}`}
                aria-pressed={isSelected}
                className={`world-map-country${isSelected ? " is-selected" : ""}`}
                data-numeric-code={numericCode}
                d={path}
                fill={getCountryFill(numericCode, index)}
                key={numericCode}
                onClick={() => onCountrySelect(numericCode)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onCountrySelect(numericCode);
                  }
                }}
                onPointerEnter={() => setIsCountryHovered(true)}
                onPointerLeave={() => setIsCountryHovered(false)}
                role="button"
                tabIndex={0}
              />
            );
          })}
          {islandFeatures.map((island, index) => {
            const { numericCode, islandGroup } = island.properties;
            const isSelected =
              selectedNumericCode === numericCode &&
              (selectedIslandName === null ||
                selectedIslandName === islandGroup);
            const path = pathGenerator(island);

            if (!path) {
              return null;
            }

            const countryIndex = countryFeatures.findIndex(
              (country) =>
                String(country.id).padStart(3, "0") === numericCode,
            );
            const islandName = islandGroup;

            return (
              <path
                aria-label={`Selecionar ${islandGroup}`}
                aria-pressed={isSelected}
                className={`world-map-country${isSelected ? " is-selected" : ""}`}
                data-numeric-code={numericCode}
                data-island-group={islandGroup}
                d={path}
                fill={getCountryFill(
                  numericCode,
                  countryIndex < 0 ? countryFeatures.length : countryIndex,
                )}
                key={`${numericCode}-${index}`}
                onClick={() => onCountrySelect(numericCode, islandName)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onCountrySelect(numericCode, islandName);
                  }
                }}
                onPointerEnter={() => setIsCountryHovered(true)}
                onPointerLeave={() => setIsCountryHovered(false)}
                role="button"
                tabIndex={0}
              />
            );
          })}
        </g>
      </svg>
      <MobileGlobe
        selectedNumericCode={selectedNumericCode}
        selectedIslandName={selectedIslandName}
        onCountrySelect={onCountrySelect}
      />
      <span
        ref={cursorTargetRef}
        className="map-hover-target"
        aria-hidden="true"
      />
      <div className="map-zoom-controls" aria-label="Controles de zoom do mapa">
        <button
          type="button"
          aria-label="Aumentar zoom"
          disabled={zoom >= 1.4}
          onClick={() => setZoom((currentZoom) => Math.min(1.4, currentZoom + 0.1))}
        >
          +
        </button>
        <button
          type="button"
          aria-label="Diminuir zoom"
          disabled={zoom <= 1}
          onClick={() => setZoom((currentZoom) => Math.max(1, currentZoom - 0.1))}
        >
          −
        </button>
      </div>
    </div>
  );
}
