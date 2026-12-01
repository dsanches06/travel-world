import { useRef, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import macaronesiaData from "../../data/macaronesia-islands.json";
import type {
  GeometryCollection,
  Objects,
  Topology,
} from "topojson-specification";
import worldTopologyData from "world-atlas/countries-110m.json";

type CountryProperties = {
  [key: string]: unknown;
  name?: string;
};

type CountryObjects = Objects<CountryProperties>;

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

const worldTopology = worldTopologyData as unknown as Topology<CountryObjects>;
const countriesObject = worldTopology.objects.countries;

if (countriesObject.type !== "GeometryCollection") {
  throw new Error("O ficheiro do mapa não contém uma coleção de países.");
}

const countryFeatures = feature(
  worldTopology,
  countriesObject as GeometryCollection<CountryProperties>,
).features.filter((country) => String(country.id).padStart(3, "0") !== "010");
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
  onCountrySelect: (numericCode: string, islandName?: string) => void;
};

export default function WorldMap({
  selectedNumericCode,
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

            if (!path) {
              return null;
            }

            return (
              <path
                aria-label={`Selecionar ${countryName}`}
                aria-pressed={selectedNumericCode === numericCode}
                className={`world-map-country${selectedNumericCode === numericCode ? " is-selected" : ""}`}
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
                aria-pressed={selectedNumericCode === numericCode}
                className={`world-map-country${selectedNumericCode === numericCode ? " is-selected" : ""}`}
                data-numeric-code={numericCode}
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
