import { useState } from "react";
import "./BrowseFlights.css";
import type { CabinClass } from "./BrowseFlights.ts";
import useFlights from "./UseFlightHook.tsx";

const today = new Date().toISOString().slice(0, 10);

export default function BrowseFlights() {
  const [origin, setOrigin] = useState("SOF");
  const [destination, setDestination] = useState("LHR");
  const [departureDate, setDepartureDate] = useState("");
  const [cabinClass, setCabinClass] = useState<CabinClass>("economy");
  const [adults, setAdults] = useState(1);
  const [maxStops, setMaxStops] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [currency, setCurrency] = useState("EUR");

<<<<<<< Updated upstream
  const { offers, isSample, loading, error, searchFlights } = useFlights();
=======
  const { offers, loading, error, searchFlights } = useFlights();
>>>>>>> Stashed changes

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
        <div className="bf-filters">
          <fieldset className="bf-panel">
            <legend>Basic</legend>
            <p className="bf-panel-hint">Where, when and who flies.</p>

            <div className="bf-row">
              <div className="bf-field">
                <label htmlFor="from">From</label>
                <input
                  id="from"
                  name="from"
                  className="bf-code"
                  value={origin}
                  onChange={(event) =>
                    setOrigin(event.target.value.toUpperCase())
                  }
                  placeholder="SOF"
                  maxLength={3}
                  required
                />
              </div>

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
          </fieldset>

          <fieldset className="bf-panel">
            <legend>Specific</legend>
            <p className="bf-panel-hint">
              Narrow down the offers returned by the provider.
            </p>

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

            <div className="bf-row">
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
            </div>
          </fieldset>
        </div>

        <div className="bf-actions">
          <button
            type="button"
            className="bf-btn bf-btn-ghost"
            onClick={resetFilters}
          >
            Reset filters
          </button>

          <button
            type="submit"
            className="bf-btn bf-btn-primary"
            disabled={loading}
          >
            {loading ? "Searching..." : "Search flights"}
          </button>
        </div>
      </form>

      {error && <p role="alert">{error}</p>}

      <section aria-live="polite">
        {offers.length > 0 && (
          <>
<<<<<<< Updated upstream
            <h2>{isSample ? "Sample flights" : "Flight offers"}</h2>
            <div className="bf-results">
              {offers.map((offer, index) => {
                const segments = offer.outbound?.segments ?? [];
                const duration = offer.outbound?.duration_minutes ?? 0;
                const stops = Math.max(0, segments.length - 1);

                return (
                  <article
                    className="bf-panel"
                    key={offer.ignav_id ?? offer.id ?? index}
                  >
                    <h3>{offer.outbound?.carrier}</h3>
                    <p>
                      {segments[0]?.origin} → {segments.at(-1)?.destination}
                    </p>
                    <p>
                      {offer.price?.amount} {offer.price?.currency}
                    </p>
                    <p>
                      Duration: {Math.floor(duration / 60)}h {duration % 60}m
                    </p>
                    <p>Stops: {stops === 0 ? "Direct" : stops}</p>
                    <p>Fare status: {offer.price?.status ?? "unknown"}</p>
                  </article>
                );
              })}
            </div>
=======
            <h2>Search details</h2>
            <article className="bf-panel">
              <p>Origin: {origin}</p>
              <p>Destination: {destination}</p>
              <p>Departure date: {departureDate}</p>
              <p>Adults: {adults}</p>
              <p>Cabin class: {cabinClass}</p>
            </article>
>>>>>>> Stashed changes
          </>
        )}
      </section>
    </div>
  );
}
