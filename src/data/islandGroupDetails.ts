export type IslandGroupDetails = {
  countryName: string;
  countryCode: string;
  capitalLabel: string;
  capitals: string;
  currency: string;
  weatherCity: string;
  areaKm2: number;
  population: number;
  populationYear: number;
};

export const islandGroupDetails: Record<string, IslandGroupDetails> = {
  Açores: {
    countryName: "Portugal",
    countryCode: "PT",
    capitalLabel: "Capitais",
    capitals: "Ponta Delgada, Horta e Angra do Heroísmo",
    currency: "Euro (EUR) · €",
    weatherCity: "Ponta Delgada",
    areaKm2: 2322,
    population: 236413,
    populationYear: 2021,
  },
  Madeira: {
    countryName: "Portugal",
    countryCode: "PT",
    capitalLabel: "Capital",
    capitals: "Funchal",
    currency: "Euro (EUR) · €",
    weatherCity: "Funchal",
    areaKm2: 801,
    population: 266130,
    populationYear: 2025,
  },
  Canárias: {
    countryName: "Espanha",
    countryCode: "ES",
    capitalLabel: "Capitais",
    capitals: "Santa Cruz de Tenerife e Las Palmas de Gran Canaria",
    currency: "Euro (EUR) · €",
    weatherCity: "Santa Cruz de Tenerife",
    areaKm2: 7446.95,
    population: 2127625,
    populationYear: 2018,
  },
};
