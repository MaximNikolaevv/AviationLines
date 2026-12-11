import type { FlightOffer } from "./BrowseFlights.ts";

// Static demo data, shown before the user runs a real search
const sampleFlights: FlightOffer[] = [
  {
    id: "sample-1",
    price: { amount: 89, currency: "EUR", status: "sample" },
    outbound: {
      carrier: "Bulgaria Air",
      duration_minutes: 200,
      segments: [
        {
          departure_airport: "SOF",
          arrival_airport: "LHR",
          departure_time_local: "2027-02-26T07:30:00",
          arrival_time_local: "2027-02-26T08:50:00",
          marketing_carrier_code: "FB",
          flight_number: "851",
        },
      ],
    },
  },
  {
    id: "sample-2",
    price: { amount: 54, currency: "EUR", status: "sample" },
    outbound: {
      carrier: "Wizz Air",
      duration_minutes: 205,
      segments: [
        {
          departure_airport: "SOF",
          arrival_airport: "LTN",
          departure_time_local: "2027-02-26T19:00:00",
          arrival_time_local: "2027-02-26T20:25:00",
          marketing_carrier_code: "W6",
          flight_number: "4301",
        },
      ],
    },
  },
  {
    id: "sample-3",
    price: { amount: 142, currency: "EUR", status: "sample" },
    outbound: {
      carrier: "Lufthansa",
      duration_minutes: 315,
      segments: [
        {
          departure_airport: "SOF",
          arrival_airport: "FRA",
          departure_time_local: "2027-02-26T06:00:00",
          arrival_time_local: "2027-02-26T07:30:00",
          marketing_carrier_code: "LH",
          flight_number: "1429",
        },
        {
          departure_airport: "FRA",
          arrival_airport: "LHR",
          departure_time_local: "2027-02-26T09:30:00",
          arrival_time_local: "2027-02-26T10:15:00",
          marketing_carrier_code: "LH",
          flight_number: "920",
        },
      ],
    },
  },
];

// Returns a Promise so it behaves like a real request
export default function loadSampleFlights(): Promise<FlightOffer[]> {
  return Promise.resolve(sampleFlights);
}
