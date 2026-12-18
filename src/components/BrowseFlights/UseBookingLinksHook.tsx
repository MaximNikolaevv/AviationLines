import { useState } from "react";
import type { BookingLink } from "./BrowseFlights.ts";

type BookingLinksResponse = {
  links?: BookingLink[];
  error?: string;
};

// Loads the booking links of ONE offer. Each offer card creates its own
// instance, so the state (loading, error, links) is per card.
export default function useBookingLinks() {
  // null = not requested yet.
  const [links, setLinks] = useState<BookingLink[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadLinks = async (ignavId: string) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/offers/bookingLinks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ignav_id: ignavId }),
      });

      const data = (await response.json()) as BookingLinksResponse;

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to load booking links");
      }

      setLinks(data.links ?? []);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return { links, loading, error, loadLinks };
}
