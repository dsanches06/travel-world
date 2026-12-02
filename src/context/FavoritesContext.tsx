import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

export type FavoriteDestination = {
  key: string;
  name: string;
  image: string;
  flagImage?: string;
  location?: string;
  population?: string;
  description?: string;
};

type FavoritesContextValue = {
  favorites: FavoriteDestination[];
  isFavorite: (key: string) => boolean;
  toggleFavorite: (destination: FavoriteDestination) => void;
};

const storageKey = "travel-world:favorites";
const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function isFavoriteDestination(value: unknown): value is FavoriteDestination {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const destination = value as Record<string, unknown>;

  return (
    typeof destination.key === "string" &&
    typeof destination.name === "string" &&
    typeof destination.image === "string" &&
    (destination.flagImage === undefined ||
      typeof destination.flagImage === "string") &&
    (destination.location === undefined ||
      typeof destination.location === "string") &&
    (destination.population === undefined ||
      typeof destination.population === "string") &&
    (destination.description === undefined ||
      typeof destination.description === "string")
  );
}

function readFavorites(): FavoriteDestination[] {
  try {
    const stored = window.localStorage.getItem(storageKey);

    if (!stored) {
      return [];
    }

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
      throw new Error("Os favoritos guardados têm um formato inválido.");
    }

    const favorites = parsed.filter(isFavoriteDestination);

    if (favorites.length !== parsed.length) {
      console.error("Alguns favoritos guardados foram ignorados por serem inválidos.");
    }

    return favorites;
  } catch (error) {
    console.error("Não foi possível carregar os favoritos guardados.", error);
    return [];
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState(readFavorites);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(favorites));
    } catch (error) {
      console.error("Não foi possível guardar os favoritos.", error);
    }
  }, [favorites]);

  function isFavorite(key: string) {
    return favorites.some((destination) => destination.key === key);
  }

  function toggleFavorite(destination: FavoriteDestination) {
    setFavorites((currentFavorites) =>
      currentFavorites.some((favorite) => favorite.key === destination.key)
        ? currentFavorites.filter((favorite) => favorite.key !== destination.key)
        : [...currentFavorites, destination],
    );
  }

  return (
    <FavoritesContext.Provider
      value={{ favorites, isFavorite, toggleFavorite }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error("useFavorites deve ser utilizado dentro de FavoritesProvider.");
  }

  return context;
}
