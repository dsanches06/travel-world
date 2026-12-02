import { countryFeatures } from "./worldCountries";

export type CountrySearchOption = {
  numericCode: string;
  name: string;
  aliases: string[];
};

const localizedCountryAliases: Record<string, string[]> = {
  "United States of America": ["Estados Unidos", "EUA"],
  "United Kingdom": ["Reino Unido"],
  "South Korea": ["Coreia do Sul"],
  "North Korea": ["Coreia do Norte"],
  "Dem. Rep. Congo": ["República Democrática do Congo"],
  "Côte d'Ivoire": ["Costa do Marfim"],
  Brazil: ["Brasil"],
  France: ["França"],
  Germany: ["Alemanha"],
  Japan: ["Japão"],
  Spain: ["Espanha"],
  Italy: ["Itália"],
  Russia: ["Rússia"],
  Switzerland: ["Suíça"],
  Greece: ["Grécia"],
  Egypt: ["Egito"],
  Morocco: ["Marrocos"],
  India: ["Índia"],
  Turkey: ["Turquia"],
  Philippines: ["Filipinas"],
  Netherlands: ["Países Baixos", "Holanda"],
  Czechia: ["Chéquia", "República Checa"],
  "South Africa": ["África do Sul"],
  "New Zealand": ["Nova Zelândia"],
  "Saudi Arabia": ["Arábia Saudita"],
  "United Arab Emirates": ["Emirados Árabes Unidos"],
  "Central African Rep.": ["República Centro-Africana"],
  "Bosnia and Herz.": ["Bósnia e Herzegovina"],
  Macedonia: ["Macedónia do Norte"],
  "S. Sudan": ["Sudão do Sul"],
};

function normalizeCountrySearchTerm(value: string) {
  return value
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-PT");
}

const countrySearchOptions: CountrySearchOption[] = countryFeatures.flatMap(
  (country) => {
    const numericCode =
      country.id === undefined ? "" : String(country.id).padStart(3, "0");
    const name =
      typeof country.properties?.name === "string"
        ? country.properties.name
        : "";

    return /^\d{1,3}$/.test(numericCode) && name
      ? [
          {
            numericCode,
            name,
            aliases: localizedCountryAliases[name] ?? [],
          },
        ]
      : [];
  },
);

export function searchCountries(query: string) {
  const term = normalizeCountrySearchTerm(query);

  if (!term) {
    return [...countrySearchOptions].sort((left, right) =>
      left.name.localeCompare(right.name),
    );
  }

  return countrySearchOptions
    .filter((country) =>
      [country.name, ...country.aliases].some((name) =>
        normalizeCountrySearchTerm(name).includes(term),
      ),
    )
    .sort((left, right) => {
      const score = (country: CountrySearchOption) => {
        const names = [country.name, ...country.aliases].map(
          normalizeCountrySearchTerm,
        );

        if (names.includes(term)) {
          return 0;
        }

        return names.some((name) => name.startsWith(term)) ? 1 : 2;
      };

      return score(left) - score(right) || left.name.localeCompare(right.name);
    });
}

export function resolveCountrySearch(query: string) {
  const term = normalizeCountrySearchTerm(query);
  const matches = searchCountries(query);
  const exactMatches = matches.filter((country) =>
    [country.name, ...country.aliases].some(
      (name) => normalizeCountrySearchTerm(name) === term,
    ),
  );

  if (exactMatches.length === 1) {
    return exactMatches[0];
  }

  return exactMatches.length === 0 && matches.length === 1
    ? matches[0]
    : null;
}
