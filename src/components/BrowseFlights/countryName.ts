const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

// "DE" -> "Germany". Returns the input if it is not a region code.
export default function countryName(country: string) {
  return /^[A-Z]{2}$/.test(country)
    ? (regionNames.of(country) ?? country)
    : country;
}
