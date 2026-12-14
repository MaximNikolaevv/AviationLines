import { useEffect, useState } from "react";
import type { Airport, AirportChoice } from "./BrowseFlights.ts";
import countryName from "./countryName.ts";

type Props = {
  id: string;
  label: string;
  placeholder: string;
  value: AirportChoice;
  onChange: (value: AirportChoice) => void;
};

type Result = {
  query: string;
  airports: Airport[];
  matchedCountry: string | null;
  error: string;
};

const EMPTY: Result = {
  query: "",
  airports: [],
  matchedCountry: null,
  error: "",
};

export default function AirportInput({
  id,
  label,
  placeholder,
  value,
  onChange,
}: Props) {
  const [result, setResult] = useState<Result>(EMPTY);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  // Search only while typing, not after an airport has been picked.
  const query = value.airport ? "" : value.text.trim();

  useEffect(() => {
    if (query.length < 3) return;

    const controller = new AbortController();

    // Debounce: wait until the user stops typing, to save paid requests.
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/offers/airports?q=${encodeURIComponent(query)}`,
          { signal: controller.signal },
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Could not search airports.");
        }

        setResult({ ...EMPTY, ...data, query });
        setActive(0);
      } catch (error) {
        if (controller.signal.aborted) return;

        setResult({
          ...EMPTY,
          query,
          error:
            error instanceof Error
              ? error.message
              : "Could not search airports.",
        });
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const showList = open && query.length >= 3;
  const isSearching = result.query !== query;
  const airports = showList && !isSearching ? result.airports : [];

  const pick = (airport: Airport) => {
    onChange({ text: `${airport.city} (${airport.code})`, airport });
    setOpen(false);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") setOpen(false);
    if (airports.length === 0) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((active + step + airports.length) % airports.length);
    } else if (event.key === "Enter") {
      event.preventDefault(); // Do not submit the form while picking.
      pick(airports[active]);
    }
  };

  return (
    <div className="bf-field bf-autocomplete">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        role="combobox"
        aria-expanded={showList}
        aria-controls={`${id}-list`}
        aria-activedescendant={
          airports[active] ? `${id}-${airports[active].code}` : undefined
        }
        autoComplete="off"
        value={value.text}
        placeholder={placeholder}
        onChange={(event) => {
          onChange({ text: event.target.value, airport: null });
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        required
      />

      {showList && (
        <div className="bf-suggestions">
          {isSearching && <p role="status">Searching...</p>}
          {!isSearching && result.error && <p>{result.error}</p>}
          {!isSearching && !result.error && airports.length === 0 && (
            <p>No airports found.</p>
          )}
          {airports.length > 0 && result.matchedCountry && (
            <p>Including airports in {result.matchedCountry}</p>
          )}

          <ul id={`${id}-list`} role="listbox">
            {airports.map((airport, index) => (
              <li
                key={airport.code}
                id={`${id}-${airport.code}`}
                role="option"
                aria-selected={index === active}
                ref={
                  index === active
                    ? (item) => item?.scrollIntoView({ block: "nearest" })
                    : undefined
                }
                // mousedown fires before blur, so the list is still open.
                onMouseDown={(event) => {
                  event.preventDefault();
                  pick(airport);
                }}
              >
                <strong>{airport.code}</strong> {airport.city},{" "}
                {countryName(airport.country)}
                <small>{airport.name}</small>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
