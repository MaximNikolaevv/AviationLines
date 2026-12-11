import { useState } from "react";
import type { FlightSearch } from "./BrowseFlights";

export default function useFlights() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

      const searchParams = searchData;
      console.log("Searching flights with params:", searchParams);
      const response = await fetch("/offers/proposedOffers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(searchData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch flights");
      }

      setOffers(Array.isArray(data) ? data : (data.itineraries ?? []));
      console.log("Fetched flight offers:", data);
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
  };
}
