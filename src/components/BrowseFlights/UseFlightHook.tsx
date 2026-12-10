<<<<<<< Updated upstream
import { useEffect, useState } from "react";
import type { FlightOffer, FlightSearch } from "./BrowseFlights";
import loadSampleFlights from "./sampleFlights.ts";

export default function useFlights() {
  const [offers, setOffers] = useState<FlightOffer[]>([]);
  const [isSample, setIsSample] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load the sample flights once, when the page first opens
  useEffect(() => {
    let ignore = false;

    loadSampleFlights().then((flights) => {
      if (!ignore) setOffers(flights);
    });

    return () => {
      ignore = true;
    };
  }, []);

=======
import { useState } from "react";
import type { FlightSearch } from "./BrowseFlights";

export default function useFlights() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

>>>>>>> Stashed changes
  const searchFlights = async (searchData: FlightSearch) => {
    if (
      !searchData.origin.trim() ||
      !searchData.destination.trim() ||
      !searchData.departureDate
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
      
      const { departureDate, ...searchParams } = searchData;
      const response = await fetch("/offers/proposedOffers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...searchParams,
          departure_date: departureDate,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch flights");
      }

      setOffers(Array.isArray(data) ? data : (data.itineraries ?? []));
<<<<<<< Updated upstream
      setIsSample(false);
=======
>>>>>>> Stashed changes
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return {
    offers,
<<<<<<< Updated upstream
    isSample,
=======
>>>>>>> Stashed changes
    loading,
    error,
    searchFlights,
  };
}
