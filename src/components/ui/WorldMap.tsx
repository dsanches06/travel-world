import { useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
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

const worldTopology = worldTopologyData as unknown as Topology<CountryObjects>;
const countriesObject = worldTopology.objects.countries;

if (countriesObject.type !== "GeometryCollection") {
  throw new Error("O ficheiro do mapa não contém uma coleção de países.");
}

const countries = feature(
  worldTopology,
  countriesObject as GeometryCollection<CountryProperties>,
);
const mapWidth = 1200;
const mapHeight = 520;
const projection = geoNaturalEarth1().fitSize([mapWidth, mapHeight], countries);
const pathGenerator = geoPath(projection);
const countryColors = ["#8cc978", "#f0d975", "#82c9dc", "#eca28c", "#8ba9dc"];

type WorldMapProps = {
  selectedNumericCode: string | null;
  onCountrySelect: (numericCode: string) => void;
};

export default function WorldMap({
  selectedNumericCode,
  onCountrySelect,
}: WorldMapProps) {
  const [zoom, setZoom] = useState(1);

  return (
    <div className="world-map-layer">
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
          {countries.features.map((country, index) => {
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
                fill={countryColors[index % countryColors.length]}
                key={numericCode}
                onClick={() => onCountrySelect(numericCode)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onCountrySelect(numericCode);
                  }
                }}
                role="button"
                tabIndex={0}
              />
            );
          })}
        </g>
      </svg>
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
