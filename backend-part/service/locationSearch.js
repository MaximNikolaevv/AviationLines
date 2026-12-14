// Turns free text ("Germny", "germ", "usa") into a known country name.
// Country names come from the built-in Intl API, so no extra dependency is needed.
const regionNames = new Intl.DisplayNames(["en"], {
  type: "region",
  fallback: "none",
});

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Common names people type that differ from the official English ones.
const ALIASES = {
  usa: "United States",
  america: "United States",
  uk: "United Kingdom",
  england: "United Kingdom",
  britain: "United Kingdom",
  uae: "United Arab Emirates",
  holland: "Netherlands",
  turkey: "Turkey",
  turkiye: "Turkey",
  "czech republic": "Czechia",
};

// Lowercase and strip accents, so "Türkiye" and "turkiye" compare equal.
export function normalize(text) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function buildCountries() {
  const countries = [];

  for (const first of LETTERS) {
    for (const second of LETTERS) {
      const code = first + second;
      const name = regionNames.of(code);

      // Skip unused codes, deprecated ones (DD is rewritten to DE) and groups.
      const [canonical] = Intl.getCanonicalLocales(`und-${code}`);

      if (!name || !canonical.endsWith(code)) continue;
      if (["EU", "EZ", "UN", "XA", "XB", "ZZ"].includes(code)) continue;

      // "Myanmar (Burma)" and "Hong Kong SAR China" are searched by short name.
      const shortName = name.replace(/ \(.*\)| SAR China/, "");
      countries.push({ name: shortName, key: normalize(shortName) });
    }
  }

  return countries;
}

const COUNTRIES = buildCountries();

// Damerau-Levenshtein distance: how many single-letter edits separate two words.
// Swapping two neighbours ("Itlay" -> "Italy") counts as one edit.
function distance(a, b) {
  const table = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : i)),
  );

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      table[i][j] = Math.min(
        table[i - 1][j] + 1, // delete
        table[i][j - 1] + 1, // insert
        table[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), // replace
      );

      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        table[i][j] = Math.min(table[i][j], table[i - 2][j - 2] + 1); // swap
      }
    }
  }

  return table[a.length][b.length];
}

// Returns { name, exact } or null.
export function matchCountry(text) {
  const query = normalize(text);

  if (Object.hasOwn(ALIASES, query)) {
    return { name: ALIASES[query], exact: true };
  }

  const exact = COUNTRIES.find((country) => country.key === query);
  if (exact) return { name: exact.name, exact: true };

  // Short words are too ambiguous for guessing.
  if (query.length < 4) return null;

  const byPrefix = COUNTRIES.filter((country) => country.key.startsWith(query));
  if (byPrefix.length === 1) return { name: byPrefix[0].name, exact: false };

  const allowedEdits = query.length >= 7 ? 2 : 1;
  const close = COUNTRIES.map((country) => ({
    name: country.name,
    edits: distance(query, country.key),
  }))
    .filter((country) => country.edits <= allowedEdits)
    .sort((a, b) => a.edits - b.edits);

  // Two equally close countries means we should not guess.
  if (close.length === 0 || close[0].edits === close[1]?.edits) return null;

  return { name: close[0].name, exact: false };
}
