import { useState } from "react";
import type { FlightOffer, FlightSearch } from "./BrowseFlights";

type FlightSearchResponse = {
  itineraries?: FlightOffer[];
  error?: string;
};

export default function useFlights() {
  // null = no successful search yet, [] = searched and found nothing.
  const [offers, setOffers] = useState<FlightOffer[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const clearResults = () => {
    setOffers(null);
    setError("");
  };

  const searchFlights = async (searchData: FlightSearch) => {
    clearResults();

    if (
      !searchData.origin ||
      !searchData.destination ||
      !searchData.departure_date
    ) {
      setError(
        "Choose origin and destination from the suggestions and pick a date.",
      );
      return;
    }

    if (searchData.origin === searchData.destination) {
      setError("Origin and destination must be different.");
      return;
    }

    if (
      searchData.return_date &&
      searchData.return_date < searchData.departure_date
    ) {
      setError("Return date cannot be before the departure date.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/offers/proposedOffers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(searchData),
      });

      const data = (await response.json()) as FlightSearchResponse;

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to fetch flights");
      }

      setOffers(data.itineraries ?? []);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return {
    offers,
    loading,
    error,
    searchFlights,
    clearResults,
  };
}
