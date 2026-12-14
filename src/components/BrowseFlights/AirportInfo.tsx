import type { Airport } from "./BrowseFlights.ts";
import countryName from "./countryName.ts";

type Props = {
  title: string;
  airport: Airport;
};

// Basic details of a picked airport, taken from the airport search result.
export default function AirportInfo({ title, airport }: Props) {
  return (
    <article className="bf-airport">
      <h2>{title}</h2>
      <dl>
        <dt>Airport</dt>
        <dd>{airport.name}</dd>
        <dt>Code</dt>
        <dd>{airport.code}</dd>
        <dt>City</dt>
        <dd>{airport.city}</dd>
        <dt>Country</dt>
        <dd>{countryName(airport.country)}</dd>
      </dl>
    </article>
  );
}
