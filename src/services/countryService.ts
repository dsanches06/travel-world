export type CountryCurrency = {
  code: string;
  name: string;
  symbol?: string;
};

export type CountryDetails = {
  name: string;
  numericCode: string;
  alpha2Code: string;
  flag: string;
  capital?: string | null;
  region?: string;
  subregion?: string;
  population?: number;
  currencies: CountryCurrency[];
};

const countryCache = new Map<string, CountryDetails>();
const countryFields = [
  "name",
  "numericCode",
  "alpha2Code",
  "flag",
  "capital",
  "region",
  "subregion",
  "population",
  "currencies",
].join(",");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseCountryDetails(value: unknown): CountryDetails {
  if (!isRecord(value)) {
    throw new Error("A API devolveu dados inválidos para este país.");
  }

  const { name, numericCode, alpha2Code, flag } = value;
  const code =
    typeof numericCode === "string" || typeof numericCode === "number"
      ? String(numericCode)
      : "";

  if (
    typeof name !== "string" ||
    !code ||
    typeof alpha2Code !== "string" ||
    typeof flag !== "string"
  ) {
    throw new Error("A API devolveu dados incompletos para este país.");
  }

  return {
    name,
    numericCode: code,
    alpha2Code,
    flag,
    capital:
      typeof value.capital === "string" || value.capital === null
        ? value.capital
        : undefined,
    region: typeof value.region === "string" ? value.region : undefined,
    subregion:
      typeof value.subregion === "string" ? value.subregion : undefined,
    population:
      typeof value.population === "number" ? value.population : undefined,
    currencies: Array.isArray(value.currencies)
      ? value.currencies.flatMap((currency): CountryCurrency[] => {
          if (
            !isRecord(currency) ||
            typeof currency.code !== "string" ||
            typeof currency.name !== "string"
          ) {
            return [];
          }

          return [
            {
              code: currency.code,
              name: currency.name,
              symbol:
                typeof currency.symbol === "string"
                  ? currency.symbol
                  : undefined,
            },
          ];
        })
      : [],
  };
}

export async function getCountryByNumericCode(
  numericCode: string,
  signal?: AbortSignal,
): Promise<CountryDetails> {
  if (!/^\d{1,3}$/.test(numericCode)) {
    throw new Error("O código numérico do país é inválido.");
  }

  const normalizedCode = String(Number(numericCode));
  const cachedCountry = countryCache.get(normalizedCode);

  if (cachedCountry) {
    return cachedCountry;
  }

  const response = await fetch(
    `https://countries.dev/numericcode/${encodeURIComponent(normalizedCode)}?fields=${countryFields}`,
    { signal },
  );

  if (!response.ok) {
    throw new Error(
      `Não foi possível carregar o país (HTTP ${response.status}).`,
    );
  }

  const country = parseCountryDetails(await response.json());
  countryCache.set(normalizedCode, country);
  return country;
}
