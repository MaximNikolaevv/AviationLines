export type CabinClass = "economy" | "premium_economy" | "business" | "first";

export type FlightSearch = {
  origin: string;
  destination: string;
  // departure_date: string;
  // adults: number;
  // cabin_class: CabinClass;
  // market: string;
  // max_stops?: number;
  // max_price?: number;
  // currency?: string;
};

export type DestinationDetails = {
  country: string;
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
      departure_airport?: string;
      arrival_airport?: string;
      departure_time_local?: string;
      arrival_time_local?: string;
      marketing_carrier_code?: string;
      flight_number?: string;
    }>;
  };
  [key: string]: unknown;
}
