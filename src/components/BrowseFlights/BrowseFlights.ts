export type CabinClass = "economy" | "premium_economy" | "business" | "first";

export type FlightSearch = {
  origin: string;
  destination: string;
  departureDate: string;
  adults: number;
  cabinClass: CabinClass;
  market: string;
};

export type ProposedFlight = {
  origin: string;
  destination: string;
};

export type FlightOffer = {
  ignav_id?: string;
  id?: string;
  price?: {
    amount?: number | string;
    currency?: string;
    status?: string;
  };
  outbound?: {
    carrier?: string;
    duration_minutes?: number;
    segments?: Array<{
      origin?: string;
      destination?: string;
      departure?: string;
      arrival?: string;
      carrier?: string;
      flight_number?: string;
    }>;
  };
  [key: string]: unknown;
<<<<<<< Updated upstream
};
=======
}
>>>>>>> Stashed changes
