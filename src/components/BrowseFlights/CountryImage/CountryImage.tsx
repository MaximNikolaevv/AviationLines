import { useEffect, useState } from "react";
import type { CountryImageProps, ImageData } from "./CountryImage.ts";

export default function CountryImage({
  destinationCountry,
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

  if (loading) {
    return (
      <p className="bf-country-image-state" role="status">
        Loading destination image...
      </p>
    );
  }

  if (error) {
    return (
      <p className="bf-country-image-state" role="alert">
        {error}
      </p>
    );
  }

  if (!image) return null;

  return (
    <figure className="bf-country-image">
      <img
        src={image.image}
        alt={`Landmarks in ${image.country}`}
        loading="lazy"
      />

      <figcaption>
        {image.country} · Photo by{" "}
        <a href={image.photographerUrl} target="_blank" rel="noreferrer">
          {image.photographer}
        </a>{" "}
        on{" "}
        <a href={image.photoUrl} target="_blank" rel="noreferrer">
          Unsplash
        </a>
      </figcaption>
    </figure>
  );
}
