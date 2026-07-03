import { describe, it, expect } from "vitest";
import { prState, isDraft, shouldComment } from "../src/github.mjs";

describe("prState", () => {
  it("returns 'merged' when merged=true regardless of state", () => {
    expect(prState({ merged: true, state: "closed" })).toBe("merged");
  });
  it("returns 'closed' when state=closed and not merged", () => {
    expect(prState({ merged: false, state: "closed" })).toBe("closed");
  });
  it("returns 'open' otherwise", () => {
    expect(prState({ merged: false, state: "open" })).toBe("open");
  });
});

describe("isDraft", () => {
  it("true when draft flag is set", () => {
    expect(isDraft({ draft: true })).toBe(true);
  });
  it("false otherwise", () => {
    expect(isDraft({})).toBe(false);
    expect(isDraft(null)).toBe(false);
  });
});

describe("shouldComment", () => {
  it("returns true for 'all'", () => {
    expect(shouldComment("anything", "open", ["all"])).toBe(true);
  });
  it("returns true for matching action", () => {
    expect(shouldComment("opened", "open", ["opened", "closed"])).toBe(true);
  });
  it("treats merged as a closed variant", () => {
    expect(shouldComment("closed", "merged", ["closed"])).toBe(true);
  });
  it("returns false for non-matching action", () => {
    expect(shouldComment("labeled", "open", ["opened"])).toBe(false);
  });
});