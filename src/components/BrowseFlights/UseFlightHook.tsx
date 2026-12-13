import { useState } from "react";
import type {
  DestinationDetails,
  FlightOffer,
  FlightSearch,
} from "./BrowseFlights";

type FlightSearchResponse = {
  itineraries?: FlightOffer[];
  destination_details?: DestinationDetails | null;
  error?: string;
};

export default function useFlights() {
  const [offers, setOffers] = useState<FlightOffer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [destinationDetails, setDestinationDetails] =
    useState<DestinationDetails | null>(null);

  const searchFlights = async (searchData: FlightSearch) => {
    if (
      !searchData.origin.trim() ||
      !searchData.destination.trim() ||
      !searchData.departure_date.trim()
    ) {
      setError("Please enter origin, destination and departure date.");
      return;
    }

    if (
      searchData.origin.trim().toUpperCase() ===
      searchData.destination.trim().toUpperCase()
    ) {
      setError("Origin and destination must be different.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setDestinationDetails(null);

      const searchParams = searchData;
      console.log("Searching flights with params:", searchParams);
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
      setDestinationDetails(data.destination_details ?? null);
      console.log("Fetched flight offers:", data);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return {
    offers,
    destinationDetails,
    loading,
    error,
    searchFlights,
  };
}
