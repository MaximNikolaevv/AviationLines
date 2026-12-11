import { useState } from "react";
import "./BrowseFlights.css";
import type { CabinClass } from "./BrowseFlights.ts";
import useFlights from "./UseFlightHook.tsx";
import FlightCard from "./FlightCard.tsx";

const today = new Date().toISOString().slice(0, 10);

// Returns six consecutive days around the selected date, never in the past
const getDateStrip = (selected: string) => {
  const start = new Date(selected || today);
  start.setUTCDate(start.getUTCDate() - 2);
  const first = new Date(Math.max(start.getTime(), Date.parse(today)));

  return Array.from({ length: 6 }, (_, index) => {
    const day = new Date(first);
    day.setUTCDate(first.getUTCDate() + index);
    return day.toISOString().slice(0, 10);
  });
};

const formatDay = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

export default function BrowseFlights() {
  const [origin, setOrigin] = useState("SOF");
  const [destination, setDestination] = useState("LHR");
  const [departureDate, setDepartureDate] = useState("");
  const [cabinClass, setCabinClass] = useState<CabinClass>("economy");
  const [adults, setAdults] = useState(1);
  const [maxStops, setMaxStops] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [currency, setCurrency] = useState("EUR");
  const [sortBy, setSortBy] = useState<"price" | "duration">("price");

  const { offers, isSample, loading, error, searchFlights } = useFlights();

  const priceOf = (offer: (typeof offers)[number]) =>
    Number(offer.price?.amount ?? Infinity);
  const durationOf = (offer: (typeof offers)[number]) =>
    offer.outbound?.duration_minutes ?? Infinity;

  const valueOf = sortBy === "price" ? priceOf : durationOf;
  const sortedOffers = [...offers].sort((a, b) => valueOf(a) - valueOf(b));
  const lowestPrice = Math.min(...offers.map(priceOf));
  const shortestDuration = Math.min(...offers.map(durationOf));

  const swapAirports = () => {
    setOrigin(destination);
    setDestination(origin);
  };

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

  const resetFilters = () => {
    setOrigin("SOF");
    setDestination("LHR");
    setDepartureDate("");
    setCabinClass("economy");
    setAdults(1);
    setMaxStops("");
    setMaxPrice("");
    setCurrency("EUR");
  };

  return (
    <div className="bf-page">
      <header className="bf-header">
        <h1>Browse Flights</h1>
        <p>
          Search live flight offers departing from Bulgaria or any airport
          supported by the provider.
        </p>
      </header>

      <form onSubmit={onSubmit}>
        <div className="bf-search">
          <div className="bf-field">
            <label htmlFor="from">From</label>
            <input
              id="from"
              name="from"
              className="bf-code"
              value={origin}
              onChange={(event) => setOrigin(event.target.value.toUpperCase())}
              placeholder="SOF"
              maxLength={3}
              required
            />
          </div>

          <button
            type="button"
            className="bf-swap"
            onClick={swapAirports}
            aria-label="Swap origin and destination"
          >
            ⇄
          </button>

          <div className="bf-field">
            <label htmlFor="to">To</label>
            <input
              id="to"
              name="to"
              className="bf-code"
              value={destination}
              onChange={(event) =>
                setDestination(event.target.value.toUpperCase())
              }
              placeholder="LHR"
              maxLength={3}
              required
            />
          </div>

          <div className="bf-field">
            <label htmlFor="date">Departure date</label>
            <input
              id="date"
              name="date"
              type="date"
              min={today}
              value={departureDate}
              onChange={(event) => setDepartureDate(event.target.value)}
              required
            />
          </div>

          <div className="bf-field">
            <label htmlFor="adults">Passengers</label>
            <input
              id="adults"
              name="adults"
              type="number"
              min="1"
              max="9"
              value={adults}
              onChange={(event) =>
                setAdults(Math.max(1, Number(event.target.value)))
              }
            />
          </div>

          <div className="bf-field">
            <label htmlFor="cabin">Cabin class</label>
            <select
              id="cabin"
              name="cabin"
              value={cabinClass}
              onChange={(event) =>
                setCabinClass(event.target.value as CabinClass)
              }
            >
              <option value="economy">Economy</option>
              <option value="premium_economy">Premium economy</option>
              <option value="business">Business</option>
              <option value="first">First</option>
            </select>
          </div>

          <button
            type="submit"
            className="bf-btn bf-btn-primary"
            disabled={loading}
          >
            {loading ? "Searching..." : "Search flights"}
          </button>
        </div>

        {error && <p role="alert">{error}</p>}

        <div className="bf-layout">
          <aside className="bf-sidebar">
            <p className="bf-count">{offers.length} results</p>

            <div className="bf-sidebar-head">
              <h2>Filters</h2>
              <button type="button" className="bf-link" onClick={resetFilters}>
                Clear all
              </button>
            </div>

            <details open>
              <summary>Stops</summary>
              <div className="bf-field">
                <label htmlFor="stops">Maximum stops</label>
                <select
                  id="stops"
                  name="stops"
                  value={maxStops}
                  onChange={(event) => setMaxStops(event.target.value)}
                >
                  <option value="">Any</option>
                  <option value="0">Direct only</option>
                  <option value="1">Up to 1 stop</option>
                  <option value="2">Up to 2 stops</option>
                </select>
              </div>
            </details>

            <details open>
              <summary>Price</summary>
              <div className="bf-field">
                <label htmlFor="price">Maximum price</label>
                <input
                  id="price"
                  name="maxPrice"
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  placeholder="150"
                />
              </div>

              <div className="bf-field">
                <label htmlFor="currency">Currency</label>
                <select
                  id="currency"
                  name="currency"
                  value={currency}
                  onChange={(event) => setCurrency(event.target.value)}
                >
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="USD">USD</option>
                  <option value="BGN">BGN</option>
                </select>
              </div>
            </details>
          </aside>

          <div className="bf-main">
            <div className="bf-dates">
              {getDateStrip(departureDate).map((date) => (
                <button
                  type="button"
                  key={date}
                  className={
                    date === departureDate ? "bf-date active" : "bf-date"
                  }
                  onClick={() => setDepartureDate(date)}
                >
                  {formatDay(date)}
                </button>
              ))}
            </div>

            <div className="bf-toolbar">
              <h2>{isSample ? "Sample flights" : "Flight offers"}</h2>
              <select
                aria-label="Sort offers"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as "price" | "duration")
                }
              >
                <option value="price">Sort: Cheapest</option>
                <option value="duration">Sort: Fastest</option>
              </select>
            </div>

            <section className="bf-results" aria-live="polite">
              {sortedOffers.map((offer, index) => (
                <FlightCard
                  key={offer.ignav_id ?? offer.id ?? index}
                  offer={offer}
                  isCheapest={priceOf(offer) === lowestPrice}
                  isFastest={durationOf(offer) === shortestDuration}
                />
              ))}
            </section>
          </div>
        </div>
      </form>
    </div>
  );
}
