import { Router } from "express";
import {
  matchCountry,
  normalize,
} from "../backend-part/service/locationSearch.js";

const OffersControllers = Router();

const UNSPLASH_UTM = "utm_source=aviationlines&utm_medium=referral";
const CABIN_CLASSES = ["economy", "premium_economy", "business", "first"];
const airportCache = new Map();
const AIRPORT_CACHE_LIMIT = 500;

async function searchAirports(query) {
  const key = normalize(query);
  if (airportCache.has(key)) return airportCache.get(key);

  const params = new URLSearchParams({ q: query, limit: "20" });
  const response = await fetch(`https://ignav.com/api/airports?${params}`, {
    headers: { "X-Api-Key": process.env.API_KEY },
  });

  if (!response.ok) {
    throw new Error(`Ignav airport search failed (${response.status}).`);
  }

  const airports = await response.json();

  if (airportCache.size >= AIRPORT_CACHE_LIMIT) {
    airportCache.delete(airportCache.keys().next().value);
  }
  airportCache.set(key, airports);

  return airports;
}

OffersControllers.get("/airports", async (req, res) => {
  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";

  if (query.length < 3 || query.length > 60) {
    return res.status(400).json({ error: "Type between 3 and 60 characters." });
  }

  if (!process.env.API_KEY) {
    return res.status(500).json({ error: "Ignav API key is not configured." });
  }

  try {
    const country = matchCountry(query);
    const terms = country?.exact
      ? [country.name]
      : [query, ...(country ? [country.name] : [])];
    const results = await Promise.all(terms.map(searchAirports));
    const unique = new Map(results.flat().map((item) => [item.code, item]));

    return res.status(200).json({
      airports: [...unique.values()],
      matchedCountry: country?.name ?? null,
    });
  } catch (error) {
    console.error("Airport search error:", error);
    return res.status(502).json({ error: "Could not search airports." });
  }
});

function toFareRequest(body = {}) {
  const {
    origin,
    destination,
    departure_date,
    return_date,
    adults,
    cabin_class,
    max_stops,
    max_price,
  } = body;

  const isCode = (value) =>
    typeof value === "string" && /^[A-Z]{3}$/.test(value);
  const isIntegerBetween = (value, min, max) =>
    Number.isInteger(value) && value >= min && value <= max;

  const isDate = (value) =>
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

  // An empty or missing return date means a one-way search.
  const hasReturnDate =
    return_date !== undefined && return_date !== null && return_date !== "";

  const isValid =
    isCode(origin) &&
    isCode(destination) &&
    origin !== destination &&
    isDate(departure_date) &&
    // ISO dates (YYYY-MM-DD) compare correctly as plain strings.
    (!hasReturnDate ||
      (isDate(return_date) && return_date >= departure_date)) &&
    isIntegerBetween(adults, 1, 9) &&
    CABIN_CLASSES.includes(cabin_class) &&
    (max_stops === undefined || isIntegerBetween(max_stops, 0, 2)) &&
    (max_price === undefined || isIntegerBetween(max_price, 0, 1_000_000));

  if (!isValid) return null;

  return {
    origin,
    destination,
    departure_date,
    // undefined is dropped by JSON.stringify, so one-way bodies stay unchanged.
    return_date: hasReturnDate ? return_date : undefined,
    adults,
    cabin_class,
    max_stops,
    max_price,
    market: "BG",
  };
}

OffersControllers.post("/proposedOffers", async (req, res) => {
  const fareRequest = toFareRequest(req.body);

  if (!fareRequest) {
    return res.status(400).json({ error: "Invalid search parameters." });
  }

  if (!process.env.API_KEY) {
    return res.status(500).json({ error: "Ignav API key is not configured." });
  }

  try {
    const fareType = fareRequest.return_date ? "round-trip" : "one-way";

    const response = await fetch(`https://ignav.com/api/fares/${fareType}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY,
      },
      body: JSON.stringify(fareRequest),
    });

    const json = await response.json();

    if (!response.ok) {
      console.error("Ignav error:", response.status, json);
      return res.status(response.status).json({
        error: json.error?.message ?? "The flight search failed.",
      });
    }

    return res.status(200).json(json);
  } catch (error) {
    console.error("Offers controller error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// An ignav_id is a 32-character lowercase hex string (see the Ignav docs).
const IGNAV_ID_PATTERN = /^[a-f0-9]{32}$/;

// Ignav returns URLs without a protocol (e.g. "aa.com/booking/..."). In an
// href the browser would treat that as a relative path on our own site, so we
// add https:// and accept only valid http(s) URLs. This also rejects values
// such as "javascript:..." that must never end up in a link.
function toSafeUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return null;

  const trimmed = rawUrl.trim();
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const url = new URL(withProtocol);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

// Flattens booking_options[].links[] into one list and keeps only the fields
// the frontend needs. `legs` tells which part of the trip a link covers
// (a round-trip can require two separate purchases).
function toBookingLinks(json) {
  const options = Array.isArray(json?.booking_options) ? json.booking_options : [];

  return options.flatMap((option) =>
    (Array.isArray(option.links) ? option.links : [])
      .map((link) => ({
        providerName: link.provider_name ?? "Seller",
        providerType: link.provider_type,
        legs: Array.isArray(option.legs) ? option.legs : [],
        price: link.price,
        url: toSafeUrl(link.url),
      }))
      .filter((link) => link.url !== null),
  );
}

OffersControllers.post("/bookingLinks", async (req, res) => {
  const ignavId = req.body?.ignav_id;

  if (typeof ignavId !== "string" || !IGNAV_ID_PATTERN.test(ignavId)) {
    return res.status(400).json({ error: "Invalid offer id." });
  }

  if (!process.env.API_KEY) {
    return res.status(500).json({ error: "Ignav API key is not configured." });
  }

  try {
    const response = await fetch("https://ignav.com/api/fares/booking-links", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY,
      },
      
      body: JSON.stringify({ ignav_id: ignavId, allow_third_party: true }),
    });

    if (response.status === 404) {
      console.warn("Ignav booking links returned 404 for ignav_id:", ignavId);
      return res
        .status(404)
        .json({ error: "No booking links are available for this offer." });
    }

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      console.error("Ignav booking links error:", response.status, json);
      return res
        .status(502)
        .json({ error: "Could not load booking links. Please try again." });
    }

    const links = toBookingLinks(json);

    if (links.length === 0) {
      console.warn("No booking links found for ignav_id:", ignavId);
      return res
        .status(404)
        .json({ error: "No booking links are available for this offer." });
    }

    return res.status(200).json({ links });
  } catch (error) {
    console.error("Booking links controller error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

OffersControllers.get("/country/:country", async (req, res) => {
  try {
    const country = req.params.country;

    if (!country) {
      return res.status(400).json({ message: "Country name is required." });
    }

    if (!process.env.UNSPLASH_ACCESS_KEY) {
      return res.status(500).json({
        message: "Unsplash access key is not configured.",
      });
    }

    const response = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(country)}&per_page=1&orientation=landscape`,
      {
        headers: {
          Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
        },
      },
    );

    if (!response.ok) {
      return res.status(response.status).json({
        message: "Failed to fetch images from Unsplash.",
      });
    }

    const data = await response.json();
    const photo = data.results?.[0];

    if (!photo) {
      return res.status(404).json({
        message: `No image found for ${country}.`,
      });
    }

    return res.status(200).json({
      image: photo.urls.regular,
      country,
      photographer: photo.user.name,
      photographerUrl: `${photo.user.links.html}?${UNSPLASH_UTM}`,
      photoUrl: `${photo.links.html}?${UNSPLASH_UTM}`,
    });
  } catch (error) {
    console.error("Country image controller error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
});

export default OffersControllers;