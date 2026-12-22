import { useState } from "react" 
import "./BrowseFlights.css";
import type { AirportChoice, CabinClass } from "./BrowseFlights.ts";
import useFlights from "./UseFlightHook.tsx";
import CityImage from "../../../CityImage/CityImage.tsx";
import AirportInput from "./AirportInput.tsx";
import FlightResults from "./FlightResults.tsx";
import countryName from "./countryName.ts";

const today = new Date().toISOString().slice(0, 10);
const NO_AIRPORT: AirportChoice = { text: "", airport: null };

export default function BrowseFlights() {
  const [origin, setOrigin] = useState(NO_AIRPORT);
  const [destination, setDestination] = useState(NO_AIRPORT);
  // The destination of the last search, so typing does not change the results.
  const [searched, setSearched] = useState(NO_AIRPORT);
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [cabinClass, setCabinClass] = useState<CabinClass>("economy");
  const [adults, setAdults] = useState(1);
  const [maxStops, setMaxStops] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [offersOpen, setOffersOpen] = useState(true);

  const { offers, loading, error, searchFlights, clearResults } = useFlights();

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    setSearched(destination);
    setOffersOpen(true);
    searchFlights({
      origin: origin.airport?.code ?? "",
      destination: destination.airport?.code ?? "",
      departure_date: departureDate,
      ...(returnDate !== "" && { return_date: returnDate }),
      adults,
      cabin_class: cabinClass,
      ...(maxStops !== "" && {
        max_stops: Number(maxStops),
      }),
      ...(maxPrice !== "" && {
        max_price: Number(maxPrice),
      }),
    });
  };

  const resetFilters = () => {
    setOrigin(NO_AIRPORT);
    setDestination(NO_AIRPORT);
    clearResults();
    setDepartureDate("");
    setReturnDate("");
    setCabinClass("economy");
    setAdults(1);
    setMaxStops("");
    setMaxPrice("");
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
          <fieldset className="bf-panel bf-basic-panel">
            <legend>Basic</legend>
            <p className="bf-panel-hint">Where, when and who flies.</p>

            <div className="bf-row">
              <AirportInput
                id="from"
                label="From"
                placeholder="City, country or code"
                value={origin}
                onChange={setOrigin}
              />

              <AirportInput
                id="to"
                label="To"
                placeholder="City, country or code"
                value={destination}
                onChange={setDestination}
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
                onChange={(event) => {
                  const next = event.target.value;
                  setDepartureDate(next);
                  // A return before the new departure would be invalid.
                  if (returnDate && next && returnDate < next) {
                    setReturnDate("");
                  }
                }}
                required
              />
            </div>

            <div className="bf-field">
              <label htmlFor="return-date">Return date (optional)</label>
              <input
                id="return-date"
                name="returnDate"
                type="date"
                min={departureDate || today}
                value={returnDate}
                onChange={(event) => setReturnDate(event.target.value)}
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

          <fieldset
            id="specific-filters"
            className="bf-panel bf-specific-panel"
            hidden={!filtersOpen}
          >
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

            <div className="bf-field">
              <label htmlFor="price">Maximum price (results currency)</label>
              <input
                id="price"
                name="maxPrice"
                type="number"
                min="0"
                step="1"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="150"
              />
            </div>
          </fieldset>
        </div>

        <div className="bf-actions">
          <button
            type="button"
            className={`bf-btn bf-btn-filter${filtersOpen ? " is-active" : ""}`}
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            aria-controls="specific-filters"
          >
            {filtersOpen ? "Hide filters" : "Filters"}
          </button>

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
        {offers && searched.airport && (
          <>
            <div className="bf-destination">
              <div className="bf-destination-top">
                <CityImage
                  destinationCountry={countryName(searched.airport.country)}
                  countryCode={searched.airport.country}
                  city={searched.airport.city}
                />

                <button
                  type="button"
                  className="bf-offers-toggle"
                  aria-expanded={offersOpen}
                  aria-controls="offers-list"
                  onClick={() => setOffersOpen((open) => !open)}
                >
                  <span className="bf-offers-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
                    </svg>
                  </span>

                  <span className="bf-offers-text">
                    <strong>Flights to {searched.airport.city}</strong>
                    <small>
                      {offers.length} {offers.length === 1 ? "offer" : "offers"}
                    </small>
                  </span>

                  <span className="bf-offers-chevron" aria-hidden="true">
                    ⌄
                  </span>
                </button>
              </div>

              <div
                id="offers-list"
                className="bf-offers-list"
                hidden={!offersOpen}
              >
                {offers.length > 0 ? (
                  <FlightResults offers={offers} />
                ) : (
                  <p>
                    No flights match your filters. Try another date or more
                    stops.
                  </p>
                )}
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
