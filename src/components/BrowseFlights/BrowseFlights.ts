export type CabinClass = "economy" | "premium_economy" | "business" | "first";

export type FlightSearch = {
  origin: string;
  destination: string;
  departure_date: string;
  return_date?: string;
  adults: number;
  cabin_class: CabinClass;
  max_stops?: number;
  max_price?: number;
};

export type Airport = {
  code: string;
  name: string;
  city: string;
  country: string; // Two-letter code, e.g. "DE"
};

// What one airport field holds: the typed text and the picked airport.
export type AirportChoice = {
  text: string;
  airport: Airport | null;
};

export type ProposedFlight = {
  origin: string;
  destination: string;
};

// One direction of a trip (outbound or return).
export type FlightLeg = {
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


export type BookingLink = {
  providerName: string;
  providerType?: string;
  legs: string[];
  price?: {
    amount?: number | string;
    currency?: string;
    status?: string;
  };
  url: string; 
};

export type FlightOffer = {
  ignav_id?: string;
  id?: string;
  price?: {
    amount?: number | string;
    currency?: string;
    status?: string;
  };
  outbound?: FlightLeg;
  inbound?: FlightLeg; // Only present in round-trip results.
  [key: string]: unknown;
};