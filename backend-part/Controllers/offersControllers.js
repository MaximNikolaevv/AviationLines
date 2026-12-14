import { Router } from "express";
import { matchCountry, normalize } from "../service/locationSearch.js";

const OffersControllers = Router();

const UNSPLASH_UTM = "utm_source=aviationlines&utm_medium=referral";
const CABIN_CLASSES = ["economy", "premium_economy", "business", "first"];

// Every Ignav airport search is billed, so identical queries are cached.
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

  // Drop the oldest entry so the cache cannot grow forever.
  if (airportCache.size >= AIRPORT_CACHE_LIMIT) {
    airportCache.delete(airportCache.keys().next().value);
  }
  airportCache.set(key, airports);

  return airports;
}

// Suggestions by airport code, airport name, city or (approximate) country.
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

    // An exact country needs one request. Otherwise search the text as typed
    // first ("Bali" is a place, not a typo of "Mali"), then the guessed country.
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

// Build the Ignav request from known fields only. Returns null if invalid.
// Ignav rejects unknown fields, and the client must not control the payload.
function toFareRequest(body = {}) {
  const {
    origin,
    destination,
    departure_date,
    adults,
    cabin_class,
    max_stops,
    max_price,
  } = body;

  const isCode = (value) =>
    typeof value === "string" && /^[A-Z]{3}$/.test(value);
  const isIntegerBetween = (value, min, max) =>
    Number.isInteger(value) && value >= min && value <= max;

  const isValid =
    isCode(origin) &&
    isCode(destination) &&
    origin !== destination &&
    typeof departure_date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(departure_date) &&
    isIntegerBetween(adults, 1, 9) &&
    CABIN_CLASSES.includes(cabin_class) &&
    (max_stops === undefined || isIntegerBetween(max_stops, 0, 2)) &&
    (max_price === undefined || isIntegerBetween(max_price, 0, 1_000_000));

  if (!isValid) return null;

  // JSON.stringify leaves out the optional fields that are undefined.
  return {
    origin,
    destination,
    departure_date,
    adults,
    cabin_class,
    max_stops,
    max_price,
    market: "BG",
  };
}

// Search flight offers
OffersControllers.post("/proposedOffers", async (req, res) => {
  const fareRequest = toFareRequest(req.body);

  if (!fareRequest) {
    return res.status(400).json({ error: "Invalid search parameters." });
  }

  if (!process.env.API_KEY) {
    return res.status(500).json({ error: "Ignav API key is not configured." });
  }

  try {
    const response = await fetch("https://ignav.com/api/fares/one-way", {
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
      // Send a readable string; Ignav returns the error as an object.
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

// Get destination country image
OffersControllers.get("/country/:country", async (req, res) => {
  try {
    const country = req.params.country;

    if (!country) {
      return res.status(400).json({
        message: "Country name is required.",
      });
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
      // Unsplash requires UTM parameters on attribution links.
      photographerUrl: `${photo.user.links.html}?${UNSPLASH_UTM}`,
      photoUrl: `${photo.links.html}?${UNSPLASH_UTM}`,
    });
  } catch (error) {
    console.error("Country image controller error:", error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
});

export default OffersControllers;
