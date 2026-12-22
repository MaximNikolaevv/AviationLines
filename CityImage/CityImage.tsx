import { useEffect, useState } from "react";
import type { CountryImageProps, ImageData } from "./CityImage.ts";

export default function CountryImage({
  destinationCountry,
  countryCode,
  city,
}: CountryImageProps) {
  const [image, setImage] = useState<ImageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchImage() {
      try {
        setLoading(true);
        setError("");
        setImage(null);

        const response = await fetch(
          `/offers/country/${encodeURIComponent(destinationCountry)}`,
          {
            signal: controller.signal,
          },
        );

        const data = (await response.json()) as ImageData & {
          message?: string;
        };

        if (!response.ok) {
          throw new Error(
            data.message ?? "Could not load a destination image.",
          );
        }

        setImage(data);
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            error instanceof Error
              ? error.message
              : "Could not load a destination image.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchImage();

    return () => controller.abort();
  }, [destinationCountry]);

  const flag = typeof countryCode === "string" && /^[A-Za-z]{2}$/.test(countryCode)
    ? countryCode.toLowerCase()
    : null;

  // The hero always shows the city and country. Only the photo can fail,
  // so a missing photo never hides the destination or the offers.
  return (
    <figure className="bf-destination-hero">
      {image && <img className="bf-hero-photo" src={image.image} alt="" />}

      <figcaption className="bf-hero-title">
        <span className="bf-hero-badge">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
          </svg>
          Your destination
        </span>

        <h2>{city}</h2>

        <p className="bf-hero-country">
          {flag && (
            <img
              className="bf-flag"
              src={`https://flagcdn.com/w40/${flag}.png`}
              srcSet={`https://flagcdn.com/w80/${flag}.png 2x`}
              alt=""
              width="28"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          )}
          {destinationCountry}
        </p>
      </figcaption>

      {image && (
        <p className="bf-hero-credit">
          Photo by{" "}
          <a href={image.photographerUrl} target="_blank" rel="noreferrer">
            {image.photographer}
          </a>{" "}
          on{" "}
          <a href={image.photoUrl} target="_blank" rel="noreferrer">
            Unsplash
          </a>
        </p>
      )}

      {loading && (
        <p className="bf-hero-credit" role="status">
          Loading photo...
        </p>
      )}

      {error && (
        <p className="bf-hero-credit" role="alert">
          {error}
        </p>
      )}
    </figure>
  );
}