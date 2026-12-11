import { useState } from "react";
import "./BrowseFlights.css";
import type { CabinClass } from "./BrowseFlights.ts";
import useFlights from "./UseFlightHook.tsx";
import SearchBar, { type TripType } from "./SearchBar.tsx";

const today = new Date().toISOString().slice(0, 10);

export default function BrowseFlights() {
  const [origin, setOrigin] = useState("SOF");
  const [destination, setDestination] = useState("LHR");
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [tripType, setTripType] = useState<TripType>("oneway");
  const [cabinClass, setCabinClass] = useState<CabinClass>("economy");
  const [adults, setAdults] = useState(1);

  const { loading, error, searchFlights } = useFlights();

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    searchFlights({
      origin: origin,
      destination: destination,
      departureDate: departureDate,
      adults: adults,
      cabinClass: cabinClass,
      market: "BG",
    });
  };

  return (
    <div className="bf-page">
      <form onSubmit={onSubmit}>
        <SearchBar
          {...{ tripType, setTripType, origin, setOrigin }}
          {...{ destination, setDestination, departureDate, setDepartureDate }}
          {...{ returnDate, setReturnDate, adults, setAdults }}
          {...{ cabinClass, setCabinClass, today, loading }}
        />

        {error && <p role="alert">{error}</p>}
      </form>
    </div>
  );
}
