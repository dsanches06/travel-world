import { useState } from "react";
import { Heart, MapPin, Users } from "lucide-react";
import type { FavoriteDestination } from "../../context/FavoritesContext";

type DestinationCardData = FavoriteDestination & {
  status?: "ready" | "loading" | "error";
};

type DestinationCardProps = {
  destination: DestinationCardData;
  isFavorite: boolean;
  onToggleFavorite: (destination: FavoriteDestination) => void;
};

export default function DestinationCard({
  destination,
  isFavorite,
  onToggleFavorite,
}: DestinationCardProps) {
  const isLoading = destination.status === "loading";
  const [loadedImage, setLoadedImage] = useState<string | null>(null);
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const imageIsLoaded = loadedImage === destination.image;
  const imageHasFailed = failedImage === destination.image;

  return (
    <article
      className={`destination-showcase-card${isLoading ? " is-loading" : ""}`}
      aria-label={`Destino: ${destination.name}`}
    >
      <div className="destination-showcase-photo">
        {destination.image && !imageHasFailed ? (
          <>
            {!imageIsLoaded && (
              <div
                className="destination-showcase-image-placeholder destination-showcase-image-skeleton"
                aria-hidden="true"
              />
            )}
            <img
              src={destination.image}
              className={`destination-showcase-image${imageIsLoaded ? " is-loaded" : " is-loading"}`}
              alt={`Paisagem de ${destination.name}`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onLoad={() => setLoadedImage(destination.image)}
              onError={() => setFailedImage(destination.image)}
            />
          </>
        ) : (
          <div
            className="destination-showcase-image-placeholder"
            role={imageHasFailed ? "img" : undefined}
            aria-label={
              imageHasFailed
                ? `Imagem de ${destination.name} indisponível`
                : undefined
            }
            aria-hidden={imageHasFailed ? undefined : true}
          />
        )}
        {destination.flagImage ? (
          <img
            className="destination-showcase-flag"
            src={destination.flagImage}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span
            className="destination-showcase-flag destination-showcase-flag-placeholder"
            aria-hidden="true"
          />
        )}
      </div>
      <button
        type="button"
        className="destination-showcase-heart"
        aria-label={
          isFavorite
            ? `Remover ${destination.name} dos favoritos`
            : `Adicionar ${destination.name} aos favoritos`
        }
        aria-pressed={isFavorite}
        onClick={() => onToggleFavorite(destination)}
      >
        <Heart aria-hidden="true" size={28} fill={isFavorite ? "currentColor" : "none"} />
      </button>
      <div className="destination-showcase-content">
        <h2>{destination.name}</h2>
        {isLoading ? (
          <div
            className="destination-showcase-loading"
            role="status"
            aria-label={`A carregar dados de ${destination.name}`}
          >
            <div className="destination-showcase-loading-meta" aria-hidden="true">
              <span className="destination-skeleton-line" />
              <span className="destination-skeleton-line" />
            </div>
            <div
              className="destination-showcase-loading-description"
              aria-hidden="true"
            >
              <span className="destination-skeleton-line" />
              <span className="destination-skeleton-line" />
            </div>
          </div>
        ) : destination.status === "error" ? (
          <p
            className="destination-showcase-status"
            role="status"
          >
            Não foi possível carregar os dados deste país.
          </p>
        ) : (
          <>
            {(destination.location || destination.population) && (
              <div className="destination-showcase-meta">
                {destination.location && (
                  <span>
                    <MapPin aria-hidden="true" size={16} />
                    {destination.location}
                  </span>
                )}
                {destination.population && (
                  <span>
                    <Users aria-hidden="true" size={16} />
                    {destination.population}
                  </span>
                )}
              </div>
            )}
            {destination.description && <p>{destination.description}</p>}
          </>
        )}
      </div>
    </article>
  );
}
