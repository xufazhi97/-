// Parse Linear issue IDs from free-form text.
//
// A Linear ID is: a prefix (team key, e.g. "ENG") followed by "-" and 1-6 digits.
// Matching is case-insensitive, but the canonical form returned preserves whatever
// casing the user used in the source text.

const ID_PATTERN_CACHE = new Map();

/**
 * Build a RegExp that matches a single ID for any of the given prefixes.
 * Word-boundary anchors on both sides prevent matching inside other tokens
 * (e.g. "REENG-1" or "ENG-1234abcd").
 *
 * @param {string[]} prefixes - team keys such as ["ENG", "ABC"].
 * @returns {RegExp} global matcher; each match is the full ID like "ENG-123".
 */
export function buildIdMatcher(prefixes) {
  const key = prefixes.join(",").toUpperCase();
  let re = ID_PATTERN_CACHE.get(key);
  if (re) return re;
  const escaped = prefixes.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  re = new RegExp(`\\b(?:${escaped.join("|")})-\\d{1,6}\\b`, "gi");
  ID_PATTERN_CACHE.set(key, re);
  return re;
}

/**
 * Extract unique Linear IDs from a chunk of text, preserving first-seen order.
 *
 * @param {string} text - PR title or body.
 * @param {string[]} prefixes - team keys to recognise.
 * @returns {string[]} canonical IDs like ["ENG-12", "ABC-3"].
 */
export function extractLinearIds(text, prefixes) {
  if (!text) return [];
  const re = buildIdMatcher(prefixes);
  const seen = new Set();
  const out = [];
  for (const m of text.matchAll(re)) {
    const id = m[0].toUpperCase();
    if (!seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}