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

export const countryFeatures = feature(
  worldTopology,
  countriesObject as GeometryCollection<CountryProperties>,
).features.filter((country) => String(country.id).padStart(3, "0") !== "010");
