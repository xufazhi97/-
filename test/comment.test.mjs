import { describe, it, expect } from "vitest";
import { buildComment, isFromBot } from "../src/comment.mjs";

describe("buildComment", () => {
  it("includes the PR URL, title, state, author, and footer marker", () => {
    const body = buildComment({
      prUrl: "https://github.com/foo/bar/pull/7",
      prTitle: "Fix ENG-1",
      prNumber: "7",
      prAuthor: "alice",
      prState: "open",
      repoFull: "foo/bar",
      botName: "github-linear-pr",
      action: "opened",
    });
    expect(body).toContain("foo/bar/pull/7");
    expect(body).toContain("PR #7");
    expect(body).toContain("Fix ENG-1");
    expect(body).toContain("@alice");
    expect(body).toContain("<!-- github-linear-pr");
  });

  it("collapses multiline titles onto one line", () => {
    const body = buildComment({
      prUrl: "x", prTitle: "Line1\nLine2", prNumber: "1",
      prAuthor: "a", prState: "open", repoFull: "r/r",
      botName: "b", action: "opened",
    });
    expect(body).toMatch(/> Line1 Line2/);
  });

  it("uses 'Merged' label when state is merged", () => {
    const body = buildComment({
      prUrl: "x", prTitle: "t", prNumber: "1",
      prAuthor: "a", prState: "merged", repoFull: "r/r",
      botName: "b", action: "closed",
    });
    expect(body).toContain("(Merged)");
  });
});

describe("isFromBot", () => {
  it("returns true for comments that carry the bot footer", () => {
    expect(isFromBot("hello\n<!-- github-linear-pr v1 -->", "github-linear-pr")).toBe(true);
  });

  it("returns false for plain comments", () => {
    expect(isFromBot("hello world", "github-linear-pr")).toBe(false);
  });

  it("returns false for null/empty body", () => {
    expect(isFromBot(null, "x")).toBe(false);
    expect(isFromBot("", "x")).toBe(false);
  });
});