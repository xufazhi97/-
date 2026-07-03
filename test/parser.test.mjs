import { describe, it, expect } from "vitest";
import { buildIdMatcher, extractLinearIds } from "../src/parser.mjs";

describe("buildIdMatcher", () => {
  it("matches a single prefix with various number lengths", () => {
    const re = buildIdMatcher(["ENG"]);
    expect("ENG-1".match(re)?.[0]).toBe("ENG-1");
    expect("ENG-123456".match(re)?.[0]).toBe("ENG-123456");
  });

  it("is case-insensitive", () => {
    const re = buildIdMatcher(["ENG"]);
    expect("eng-42".match(re)?.[0]).toBe("eng-42");
  });

  it("rejects IDs without the prefix", () => {
    const re = buildIdMatcher(["ENG"]);
    expect("PR-123".match(re)).toBeNull();
  });

  it("rejects IDs with too many digits", () => {
    const re = buildIdMatcher(["ENG"]);
    expect("ENG-1234567".match(re)).toBeNull();
  });

  it("respects word boundaries (no 'XENG-1' or 'ENG-1abc')", () => {
    const re = buildIdMatcher(["ENG"]);
    expect("XENG-1".match(re)).toBeNull();
    expect("ENG-1abc".match(re)).toBeNull();
  });

  it("supports multiple prefixes", () => {
    const re = buildIdMatcher(["ENG", "ABC"]);
    const text = "Fixes ENG-1, also ABC-2";
    const matches = [...text.matchAll(re)].map((m) => m[0].toUpperCase());
    expect(matches).toEqual(["ENG-1", "ABC-2"]);
  });

  it("escapes regex metacharacters in prefixes", () => {
    const re = buildIdMatcher(["A.B"]);
    expect("A.B-1".match(re)?.[0]).toBe("A.B-1");
  });
});

describe("extractLinearIds", () => {
  it("returns unique IDs in first-seen order", () => {
    const ids = extractLinearIds("ENG-1 then ENG-2 then ENG-1", ["ENG"]);
    expect(ids).toEqual(["ENG-1", "ENG-2"]);
  });

  it("returns an empty array on empty input", () => {
    expect(extractLinearIds("", ["ENG"])).toEqual([]);
    expect(extractLinearIds(null, ["ENG"])).toEqual([]);
  });

  it("scans both title and body combined (caller joins)", () => {
    const text = ["Fix ENG-1", "Body mentions ABC-2 and ABC-3"].join("\n");
    const ids = extractLinearIds(text, ["ENG", "ABC"]);
    expect(ids).toEqual(["ENG-1", "ABC-2", "ABC-3"]);
  });
});