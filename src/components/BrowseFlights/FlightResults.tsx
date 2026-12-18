import { useState } from "react";
import type { BookingLink, FlightLeg, FlightOffer } from "./BrowseFlights.ts";
import useBookingLinks from "./UseBookingLinksHook.tsx";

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

// A round-trip can be sold as two separate purchases. Then each link covers
// one direction only, and the user must know which one.
const legLabel = (legs: string[]) => {
  if (legs.length !== 1) return "";
  return legs[0] === "outbound" ? "Outbound only" : "Return only";
};

const linkAmount = (link: BookingLink) =>
  Number(link.price?.amount ?? Infinity);

// Short text under the provider name.
function linkNote(link: BookingLink, roundTrip: boolean) {
  const leg = roundTrip ? legLabel(link.legs) : "";
  if (leg) return leg;
  return link.providerType === "airline" ? "Airline" : "Flight provider";
}

// Rows that fit in the list before it starts to scroll (see max-height in CSS).
const VISIBLE_ROWS = 4;

function BookingOffers({
  ignavId,
  roundTrip,
}: {
  ignavId?: string;
  roundTrip: boolean;
}) {
  const { links, loading, error, loadLinks } = useBookingLinks();

  const [atEnd, setAtEnd] = useState(false);

  if (!ignavId) return null;

  if (!links) {
    return (
      <div className="bf-booking bf-booking-collapsed">
        <button
          type="button"
          className="bf-booking-open"
          onClick={() => void loadLinks(ignavId)}
          disabled={loading}
        >
          {loading ? "Loading offers..." : "View booking options"}
        </button>
        {error && (
          <p className="bf-booking-error" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  // Cheapest first. Links without a price go to the end.
  const [best, ...others] = [...links].sort(
    (a, b) => linkAmount(a) - linkAmount(b),
  );

  return (
    <section className="bf-booking" aria-label="Flight offers">
      <header className="bf-booking-head">
        <h3>Flight offers</h3>
        <span className="bf-booking-count">
          {links.length} provider{links.length > 1 ? "s" : ""}
        </span>
      </header>

      <div className="bf-booking-best">
        <div>
          <p className="bf-booking-label">Best price</p>
          <p className="bf-booking-best-price">{formatPrice(best.price)}</p>
          <p className="bf-booking-note">
            {best.providerName}
            {roundTrip && legLabel(best.legs) && ` · ${legLabel(best.legs)}`}
          </p>
        </div>
        <a
          className="bf-booking-deal"
          href={best.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View deal on ${best.providerName}`}
        >
          View deal <span aria-hidden="true">↗</span>
        </a>
      </div>

      {others.length > 0 && (
        <>
          <p className="bf-booking-label">Other available offers</p>
          <div className="bf-booking-scroll">
            <ul
              className="bf-booking-list"
              onScroll={(event) => {
                const list = event.currentTarget;
                setAtEnd(
                  list.scrollTop + list.clientHeight >= list.scrollHeight - 4,
                );
              }}
            >
              {others.map((link) => (
                <li className="bf-booking-row" key={link.url}>
                  <div className="bf-booking-name">
                    <strong>{link.providerName}</strong>
                    <span>{linkNote(link, roundTrip)}</span>
                  </div>
                  <span className="bf-booking-price">
                    {formatPrice(link.price)}
                  </span>
                  <a
                    className="bf-booking-view"
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View offer from ${link.providerName}`}
                  >
                    View <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
            {others.length > VISIBLE_ROWS && (
              <span
                className={`bf-booking-more${atEnd ? " is-hidden" : ""}`}
                aria-hidden="true"
              >
                ↓
              </span>
            )}
          </div>
        </>
      )}
    </section>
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
            <Leg leg={offer.outbound} label={offer.inbound ? "Outbound" : undefined} />
            {offer.inbound && <Leg leg={offer.inbound} label="Return" />}
          </div>

          <div className="bf-card-price">
            <p className="bf-price">{formatPrice(offer.price)}</p>
            {offer.price?.status === "unverified" && (
              <p className="bf-price-note">Price not verified</p>
            )}
          </div>

          <BookingOffers ignavId={offer.ignav_id} roundTrip={!!offer.inbound} />
        </article>
      ))}
    </div>
  );
}
