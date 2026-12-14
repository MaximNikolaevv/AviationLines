import { Router } from "express";

const OffersControllers = Router();
const destinationCountryCache = new Map();

async function findAirport(place) {
  if (typeof place !== "string" || !place.trim()) {
    return null;
  }

  if (!process.env.API_KEY) {
    throw new Error("Ignav API key is not configured.");
  }

  const query = place.trim();
  const response = await fetch(
    `https://ignav.com/api/airports?q=${encodeURIComponent(query)}&limit=20`,
    {
      headers: {
        "X-Api-Key": process.env.API_KEY,
      },
    },
  );
  const airports = await response.json();

  if (!response.ok) {
    throw new Error(`Ignav airport lookup failed (${response.status}).`);
  }

  if (!Array.isArray(airports)) {
    return null;
  }

  const exactCode = airports.find(
    (airport) =>
      typeof airport.code === "string" &&
      airport.code.toUpperCase() === query.toUpperCase(),
  );
  const airport = exactCode ?? airports.find((item) => item.code);

  if (!airport || typeof airport.code !== "string") {
    return null;
  }

  return {
    code: airport.code.toUpperCase(),
    country:
      typeof airport.country === "string" && airport.country
        ? airport.country
        : null,
  };
}

async function getDestinationCountry(code) {
  if (typeof code !== "string" || !/^[A-Z]{3}$/i.test(code.trim())) {
    return null;
  }

  const iataCode = code.trim().toUpperCase();
  const cachedCountry = destinationCountryCache.get(iataCode);

  if (cachedCountry) {
    return cachedCountry;
  }

  if (!process.env.API_KEY) {
    throw new Error("Ignav API key is not configured.");
  }

  const response = await fetch(
    `https://ignav.com/api/airports?q=${encodeURIComponent(iataCode)}&limit=20`,
    {
      headers: {
        "X-Api-Key": process.env.API_KEY,
      },
    },
  );
  const airports = await response.json();

  if (!response.ok) {
    throw new Error(`Ignav airport lookup failed (${response.status}).`);
  }

  const airport = Array.isArray(airports)
    ? airports.find((item) => item.code?.toUpperCase() === iataCode)
    : null;

  if (!airport || typeof airport.country !== "string" || !airport.country) {
    return null;
  }

  destinationCountryCache.set(iataCode, airport.country);
  return airport.country;
}

// Search flight offers
OffersControllers.post("/proposedOffers", async (req, res) => {
  try {
    const originAirport = await findAirport(req.body.origin);
    const destinationAirport = await findAirport(req.body.destination);

    if (!originAirport) {
      return res.status(400).json({
        error: `No airport found for origin "${req.body.origin}".`,
      });
    }

    if (!destinationAirport) {
      return res.status(400).json({
        error: `No airport found for destination "${req.body.destination}".`,
      });
    }

    const response = await fetch("https://ignav.com/api/fares/one-way", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY,
      },
      body: JSON.stringify({
        ...req.body,
        origin: originAirport.code,
        destination: destinationAirport.code,
      }),
    });

    const json = await response.json();

    if (!response.ok) {
      console.error("Ignav error:", response.status, json);
      return res.status(response.status).json(json);
    }

    const destinationCountry = await getDestinationCountry(destinationAirport.code);

    const enrichedResponse = { ...json, destination_details: destinationCountry ? { country: destinationCountry }: null,};

    return res.status(200).json(enrichedResponse);
  } catch (error) {
    console.error("Offers controller error:", error);

    return res.status(500).json({
      error: "Internal server error",
    });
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
      photographerUrl: photo.user.links.html,
      photoUrl: photo.links.html,
    });
  } catch (error) {
    console.error("Country image controller error:", error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
});

export default OffersControllers;
