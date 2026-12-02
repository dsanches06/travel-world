export type IslandGroupDetails = {
  countryName: string;
  countryFlag: string;
  capitalLabel: string;
  capitals: string;
  areaKm2: number;
  population: number;
  populationYear: number;
  sourceUrl: string;
};

export const islandGroupDetails: Record<string, IslandGroupDetails> = {
  Açores: {
    countryName: "Portugal",
    countryFlag: "🇵🇹",
    capitalLabel: "Capitais",
    capitals: "Ponta Delgada, Horta e Angra do Heroísmo",
    areaKm2: 2322,
    population: 236413,
    populationYear: 2021,
    sourceUrl:
      "https://pt.wikipedia.org/wiki/A%C3%A7ores_(regi%C3%A3o_aut%C3%B3noma)",
  },
  Madeira: {
    countryName: "Portugal",
    countryFlag: "🇵🇹",
    capitalLabel: "Capital",
    capitals: "Funchal",
    areaKm2: 801,
    population: 266130,
    populationYear: 2025,
    sourceUrl:
      "https://pt.wikipedia.org/wiki/Madeira_(regi%C3%A3o_aut%C3%B3noma)",
  },
  Canárias: {
    countryName: "Espanha",
    countryFlag: "🇪🇸",
    capitalLabel: "Capitais",
    capitals: "Santa Cruz de Tenerife e Las Palmas de Gran Canaria",
    areaKm2: 7446.95,
    population: 2127625,
    populationYear: 2018,
    sourceUrl: "https://pt.wikipedia.org/wiki/Can%C3%A1rias",
  },
};
