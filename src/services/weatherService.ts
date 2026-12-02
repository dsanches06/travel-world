export type CurrentWeather = {
  temperature: number;
  condition: string;
  kind: "clear" | "cloudy" | "rain" | "other";
  isDay: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getWeatherCondition(code: number) {
  if (code === 0) {
    return { condition: "Céu limpo", kind: "clear" as const };
  }

  if (code === 1) {
    return { condition: "Poucas nuvens", kind: "clear" as const };
  }

  if (code === 2) {
    return { condition: "Parcialmente nublado", kind: "cloudy" as const };
  }

  if (code === 3) {
    return { condition: "Nublado", kind: "cloudy" as const };
  }

  if (code === 45 || code === 48) {
    return { condition: "Nevoeiro", kind: "other" as const };
  }

  if (code >= 51 && code <= 67) {
    return { condition: "Chuvisco ou chuva", kind: "rain" as const };
  }

  if (code >= 71 && code <= 77) {
    return { condition: "Neve", kind: "other" as const };
  }

  if (code >= 80 && code <= 82) {
    return { condition: "Aguaceiros", kind: "rain" as const };
  }

  if (code === 85 || code === 86) {
    return { condition: "Aguaceiros de neve", kind: "other" as const };
  }

  if (code >= 95 && code <= 99) {
    return { condition: "Trovoada", kind: "rain" as const };
  }

  return { condition: "Condição variável", kind: "other" as const };
}

export async function getCurrentWeather(
  capital: string,
  countryCode: string,
  signal?: AbortSignal,
): Promise<CurrentWeather> {
  const city = capital.split(",")[0]?.trim();

  if (!city || !/^[A-Z]{2}$/i.test(countryCode)) {
    throw new Error("Não foi possível localizar a capital deste país.");
  }

  const geocodingUrl = new URL(
    "https://geocoding-api.open-meteo.com/v1/search",
  );
  geocodingUrl.searchParams.set("name", city);
  geocodingUrl.searchParams.set("count", "10");

  const geocodingResponse = await fetch(geocodingUrl, { signal });

  if (!geocodingResponse.ok) {
    throw new Error(
      `Não foi possível localizar a capital (HTTP ${geocodingResponse.status}).`,
    );
  }

  const geocodingData: unknown = await geocodingResponse.json();
  const results =
    isRecord(geocodingData) && Array.isArray(geocodingData.results)
      ? geocodingData.results
      : [];
  const location = results.find(
    (result) =>
      isRecord(result) &&
      typeof result.country_code === "string" &&
      result.country_code.toUpperCase() === countryCode.toUpperCase() &&
      typeof result.latitude === "number" &&
      Number.isFinite(result.latitude) &&
      typeof result.longitude === "number" &&
      Number.isFinite(result.longitude),
  );

  if (!isRecord(location)) {
    throw new Error("Não foi possível localizar a capital deste país.");
  }

  const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
  weatherUrl.searchParams.set("latitude", String(location.latitude));
  weatherUrl.searchParams.set("longitude", String(location.longitude));
  weatherUrl.searchParams.set(
    "current",
    "temperature_2m,weather_code,is_day",
  );
  weatherUrl.searchParams.set("timezone", "auto");

  const weatherResponse = await fetch(weatherUrl, { signal });

  if (!weatherResponse.ok) {
    throw new Error(
      `Não foi possível carregar a meteorologia (HTTP ${weatherResponse.status}).`,
    );
  }

  const weatherData: unknown = await weatherResponse.json();
  const current =
    isRecord(weatherData) && isRecord(weatherData.current)
      ? weatherData.current
      : null;

  if (
    !current ||
    typeof current.temperature_2m !== "number" ||
    !Number.isFinite(current.temperature_2m) ||
    typeof current.weather_code !== "number" ||
    !Number.isFinite(current.weather_code) ||
    typeof current.is_day !== "number"
  ) {
    throw new Error("A meteorologia devolveu dados inválidos.");
  }

  return {
    temperature: current.temperature_2m,
    ...getWeatherCondition(current.weather_code),
    isDay: current.is_day === 1,
  };
}
