import type { FlightOffer } from "./BrowseFlights.ts";

type FlightCardProps = {
  offer: FlightOffer;
  isCheapest: boolean;
  isFastest: boolean;
};

// "2027-02-26T07:30:00" -> "07:30". The string is already in airport local
// time, so we cut it instead of using Date, which could shift the hours.
const formatTime = (value?: string) => value?.slice(11, 16) ?? "--:--";

const formatDate = (value?: string) =>
  value
    ? new Date(value.slice(0, 10)).toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      })
    : "";

export default function FlightCard({
  offer,
  isCheapest,
  isFastest,
}: FlightCardProps) {
  const segments = offer.outbound?.segments ?? [];
  const first = segments[0];
  const last = segments.at(-1);
  const duration = offer.outbound?.duration_minutes ?? 0;
  const stops = Math.max(0, segments.length - 1);
  const flights = segments
    .map((s) => `${s.marketing_carrier_code ?? ""}${s.flight_number ?? ""}`)
    .join(", ");

  return (
    <article className="bf-card">
      <div className="bf-card-info">
        {(isCheapest || isFastest) && (
          <div className="bf-badges">
            {isFastest && <span className="bf-badge">Fastest</span>}
            {isCheapest && (
              <span className="bf-badge bf-badge-green">Cheapest</span>
            )}
          </div>
        )}

        <div className="bf-leg">
          <div className="bf-point">
            <strong>
              {formatTime(first?.departure_time_local)}{" "}
              {first?.departure_airport}
            </strong>
            <span>{formatDate(first?.departure_time_local)}</span>
          </div>

          <div className="bf-path">
            <span>
              {Math.floor(duration / 60)}h {duration % 60}m
            </span>
            <i className={stops === 0 ? "bf-line" : "bf-line has-stops"} />
            <span>
              {stops === 0 ? "Direct" : `${stops} stop${stops > 1 ? "s" : ""}`}
            </span>
          </div>

          <div className="bf-point bf-point-end">
            <strong>
              {formatTime(last?.arrival_time_local)} {last?.arrival_airport}
            </strong>
            <span>{formatDate(last?.arrival_time_local)}</span>
          </div>

          <p className="bf-carrier">✈ {offer.outbound?.carrier}</p>
        </div>

        <p className="bf-meta">
          Flight {flights} · Fare status: {offer.price?.status ?? "unknown"}
        </p>
      </div>

      <div className="bf-card-price">
        <p className="bf-price">
          {offer.price?.amount} <small>{offer.price?.currency}</small>
        </p>
        <p className="bf-price-note">One-way fare</p>
        <button type="button" className="bf-btn bf-btn-primary">
          View details
        </button>
      </div>
    </article>
  );
}
