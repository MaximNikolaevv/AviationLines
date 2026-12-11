import { Router } from "express";

const OffersControllers = Router();

OffersControllers.post("/proposedOffers", async (req, res) => {
  try {
    if (!process.env.API_KEY) {
      return res.status(500).json({
        error: "Ignav API key is not configured.",
      });
    }

    const response = await fetch("https://ignav.com/api/fares/one-way", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY,
      },
      body: JSON.stringify(req.body),
    });

    const json = await response.json();
    console.log("Ignav response:", json);

    if (!response.ok) {
      console.error("Ignav error:", response.status, json);

      return res.status(response.status).json(json);
    }

    return res.status(200).json(json);
  } catch (error) {
    console.error("Offers controller error:", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
});

export default OffersControllers;
