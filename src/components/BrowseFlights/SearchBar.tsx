import { Link } from "react-router-dom";
import type { CabinClass } from "./BrowseFlights.ts";

const cabinNames: Record<CabinClass, string> = {
  economy: "Economy",
  premium_economy: "Premium economy",
  business: "Business",
  first: "First",
};

export type TripType = "oneway" | "roundtrip";

type SearchBarProps = {
  tripType: TripType;
  setTripType: (value: TripType) => void;
  origin: string;
  setOrigin: (value: string) => void;
  destination: string;
  setDestination: (value: string) => void;
  departureDate: string;
  setDepartureDate: (value: string) => void;
  returnDate: string;
  setReturnDate: (value: string) => void;
  adults: number;
  setAdults: (value: number) => void;
  cabinClass: CabinClass;
  setCabinClass: (value: CabinClass) => void;
  today: string;
  loading: boolean;
};

// Moves a "YYYY-MM-DD" date by some days, never before the minimum date
const shiftDate = (date: string, days: number, min: string) => {
  const next = new Date(date || min);
  if (date) next.setUTCDate(next.getUTCDate() + days);
  const result = next.toISOString().slice(0, 10);
  return result < min ? min : result;
};

type DateFieldProps = {
  id: string;
  label: string;
  value: string;
  min: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

function DateField({
  id,
  label,
  value,
  min,
  disabled,
  onChange,
}: DateFieldProps) {
  return (
    <div className={disabled ? "bf-float is-disabled" : "bf-float"}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="date"
        min={min}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        required={!disabled}
      />
      <button
        type="button"
        className="bf-icon"
        disabled={disabled}
        onClick={() => onChange(shiftDate(value, -1, min))}
        aria-label={`${label}: previous day`}
      >
        ‹
      </button>
      <button
        type="button"
        className="bf-icon"
        disabled={disabled}
        onClick={() => onChange(shiftDate(value, 1, min))}
        aria-label={`${label}: next day`}
      >
        ›
      </button>
    </div>
  );
}

export default function SearchBar(props: SearchBarProps) {
  const isRoundTrip = props.tripType === "roundtrip";

  const swapAirports = () => {
    props.setOrigin(props.destination);
    props.setDestination(props.origin);
  };

  return (
    <header className="bf-hero">
      <div className="bf-hero-inner">
        <nav className="bf-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">›</span>
          <span>Browse Flights</span>
        </nav>

        <div className="bf-search">
          <div className="bf-trip">
            {(["roundtrip", "oneway"] as const).map((type) => (
              <button
                type="button"
                key={type}
                className={props.tripType === type ? "active" : ""}
                aria-pressed={props.tripType === type}
                onClick={() => props.setTripType(type)}
              >
                {type === "roundtrip" ? "Round trip" : "One way"}
              </button>
            ))}
          </div>

          <div className="bf-search-fields">
            <div className="bf-float">
              <label htmlFor="from">From</label>
              <input
                id="from"
                value={props.origin}
                onChange={(event) =>
                  props.setOrigin(event.target.value.toUpperCase())
                }
                placeholder="Airport code"
                maxLength={3}
                required
              />
              {props.origin && (
                <button
                  type="button"
                  className="bf-icon"
                  onClick={() => props.setOrigin("")}
                  aria-label="Clear origin"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              type="button"
              className="bf-swap"
              onClick={swapAirports}
              aria-label="Swap origin and destination"
            >
              ⇄
            </button>

            <div className="bf-float">
              <label htmlFor="to">To</label>
              <input
                id="to"
                value={props.destination}
                onChange={(event) =>
                  props.setDestination(event.target.value.toUpperCase())
                }
                placeholder="Airport code"
                maxLength={3}
                required
              />
            </div>

            <DateField
              id="date"
              label="Departure"
              value={props.departureDate}
              min={props.today}
              onChange={props.setDepartureDate}
            />

            <DateField
              id="return"
              label="Return"
              value={props.returnDate}
              min={props.departureDate || props.today}
              disabled={!isRoundTrip}
              onChange={props.setReturnDate}
            />

            {/* <details> gives us a dropdown without any extra state */}
            <details className="bf-float bf-passengers">
              <summary>
                {/* Inside summary, otherwise it is hidden while closed */}
                <span className="bf-float-label">Passengers</span>
                <span className="bf-summary-text">
                  {props.adults} adult{props.adults > 1 ? "s" : ""},{" "}
                  {cabinNames[props.cabinClass]}
                </span>
              </summary>

              <div className="bf-dropdown">
                <label htmlFor="adults">Adults</label>
                <input
                  id="adults"
                  type="number"
                  min="1"
                  max="9"
                  value={props.adults}
                  onChange={(event) =>
                    props.setAdults(Math.max(1, Number(event.target.value)))
                  }
                />

                <label htmlFor="cabin">Cabin class</label>
                <select
                  id="cabin"
                  value={props.cabinClass}
                  onChange={(event) =>
                    props.setCabinClass(event.target.value as CabinClass)
                  }
                >
                  {Object.entries(cabinNames).map(([value, name]) => (
                    <option key={value} value={value}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </details>

            <button
              type="submit"
              className="bf-search-btn"
              disabled={props.loading}
              aria-label={props.loading ? "Searching" : "Search flights"}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
            </button>
          </div>

          {isRoundTrip && (
            <p className="bf-trip-note">
              Round-trip search is not connected yet. Results show the outbound
              flight only.
            </p>
          )}
        </div>

        <div className="bf-title">
          <span aria-hidden="true">✈</span>
          <h1>Browse Flights</h1>
        </div>
      </div>
    </header>
  );
}
