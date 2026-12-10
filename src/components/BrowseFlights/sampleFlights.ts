import type { FlightOffer } from "./BrowseFlights.ts";

// Static demo data, shown before the user runs a real search
const sampleFlights: FlightOffer[] = [
  {
    id: "sample-1",
    price: { amount: 89, currency: "EUR", status: "sample" },
    outbound: {
      carrier: "Bulgaria Air",
      duration_minutes: 200,
      segments: [{ origin: "SOF", destination: "LHR", flight_number: "FB851" }],
    },
  },
  {
    id: "sample-2",
    price: { amount: 54, currency: "EUR", status: "sample" },
    outbound: {
      carrier: "Wizz Air",
      duration_minutes: 205,
      segments: [{ origin: "SOF", destination: "LTN", flight_number: "W64301" }],
    },
  },
  {
    id: "sample-3",
    price: { amount: 142, currency: "EUR", status: "sample" },
    outbound: {
      carrier: "Lufthansa",
      duration_minutes: 315,
      segments: [
        { origin: "SOF", destination: "FRA", flight_number: "LH1429" },
        { origin: "FRA", destination: "LHR", flight_number: "LH920" },
      ],
    },
  },
];

// Returns a Promise so it behaves like a real request
export default function loadSampleFlights(): Promise<FlightOffer[]> {
  return Promise.resolve(sampleFlights);
}
