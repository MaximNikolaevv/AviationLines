import type { FlightLeg, FlightOffer } from "./BrowseFlights.ts";

const MAX_OFFERS = 6;

function formatPrice(price: FlightOffer["price"]) {
  if (price?.amount === undefined || !price.currency) return "Price unknown";

  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: price.currency,
  }).format(Number(price.amount));
}

// Takes "HH:MM" out of "YYYY-MM-DDTHH:MM" without timezone conversion.
const formatTime = (local?: string) => local?.slice(11, 16) || "--:--";

function formatDuration(minutes?: number) {
  if (!minutes) return "";
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

const amountOf = (offer: FlightOffer) =>
  Number(offer.price?.amount ?? Infinity);

// One direction of the trip. The label is shown only for round-trips.
function Leg({ leg, label }: { leg?: FlightLeg; label?: string }) {
  const segments = leg?.segments ?? [];
  const first = segments[0];
  const last = segments[segments.length - 1];
  const stops = Math.max(segments.length - 1, 0);

  return (
    <>
      {label && <p className="bf-leg-label">{label}</p>}
      <div className="bf-leg">
        <div className="bf-point">
          <strong>{formatTime(first?.departure_time_local)}</strong>
          <span>{first?.departure_airport}</span>
        </div>

        <div className="bf-path">
          <span>{formatDuration(leg?.duration_minutes)}</span>
          <div className={`bf-line${stops ? " has-stops" : ""}`} />
          <span>
            {stops === 0 ? "Direct" : `${stops} stop${stops > 1 ? "s" : ""}`}
          </span>
        </div>

        <div className="bf-point bf-point-end">
          <strong>{formatTime(last?.arrival_time_local)}</strong>
          <span>{last?.arrival_airport}</span>
        </div>

        <p className="bf-carrier">{leg?.carrier}</p>
      </div>
    </>
  );
}

export default function FlightResults({ offers }: { offers: FlightOffer[] }) {
  const cheapest = [...offers]
    .sort((a, b) => amountOf(a) - amountOf(b))
    .slice(0, MAX_OFFERS);

  return (
    <div className="bf-results">
      {cheapest.map((offer, index) => (
        <article className="bf-card" key={offer.ignav_id ?? index}>
          <div className="bf-card-info">
            <Leg
              leg={offer.outbound}
              label={offer.inbound ? "Outbound" : undefined}
            />
            {offer.inbound && <Leg leg={offer.inbound} label="Return" />}
          </div>

          <div className="bf-card-price">
            <p className="bf-price">{formatPrice(offer.price)}</p>
            {offer.price?.status === "unverified" && (
              <p className="bf-price-note">Price not verified</p>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}