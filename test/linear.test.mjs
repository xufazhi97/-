import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// We test linearGraphQL with a mocked fetch to avoid hitting the real API.
import { linearGraphQL } from "../src/linear.mjs";

describe("linearGraphQL", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("sends POST with Authorization header and JSON body", async () => {
    let called = null;
    globalThis.fetch = vi.fn(async (url, init) => {
      called = { url, init };
      return new Response(JSON.stringify({ data: { ok: true } }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    });

    const data = await linearGraphQL("query Q { x }", { y: 1 }, { apiKey: "lin_api_xxx" });
    expect(data).toEqual({ ok: true });
    expect(called.url).toBe("https://api.linear.app/graphql");
    expect(called.init.method).toBe("POST");
    expect(called.init.headers.Authorization).toBe("lin_api_xxx");
    expect(called.init.headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(called.init.body)).toEqual({ query: "query Q { x }", variables: { y: 1 } });
  });

  it("throws on HTTP error", async () => {
    globalThis.fetch = vi.fn(async () => new Response("oops", { status: 401 }));
    await expect(linearGraphQL("q", {}, { apiKey: "k" })).rejects.toThrow(/HTTP 401/);
  });

  it("throws on GraphQL errors", async () => {
    globalThis.fetch = vi.fn(async () =>
      new Response(JSON.stringify({ errors: [{ message: "bad" }] }), { status: 200 }),
    );
    await expect(linearGraphQL("q", {}, { apiKey: "k" })).rejects.toThrow(/bad/);
  });

  it("requires apiKey", async () => {
    await expect(linearGraphQL("q", {}, { apiKey: "" })).rejects.toThrow(/api-key is required/);
  });

  it("honours custom apiUrl", async () => {
    let called = null;
    globalThis.fetch = vi.fn(async (url) => {
      called = url;
      return new Response(JSON.stringify({ data: {} }), { status: 200 });
    });
    await linearGraphQL("q", {}, { apiKey: "k", apiUrl: "https://example.test/gql" });
    expect(called).toBe("https://example.test/gql");
  });
});