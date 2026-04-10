import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { HttpClient } from "../../../src/util/http.js";

describe("HttpClient", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = vi.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("makes GET request with bearer token", async () => {
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({ data: "test" })
    });

    const client = new HttpClient();
    const result = await client.get("https://api.example.com/test", {
      Authorization: "Bearer token123"
    });

    expect(result).toEqual({ data: "test" });
    expect(global.fetch).toHaveBeenCalledWith(
      "https://api.example.com/test",
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          Authorization: "Bearer token123"
        })
      })
    );
  });

  it("makes GET request with Basic auth", async () => {
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => [{ id: 1 }]
    });

    const client = new HttpClient();
    const result = await client.get("https://www.webmerge.me/api/documents", {
      Authorization: "Basic abc123"
    });

    expect(result).toEqual([{ id: 1 }]);
  });

  it("makes POST request with body", async () => {
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({ id: 42 })
    });

    const client = new HttpClient();
    const result = await client.post(
      "https://api.example.com/items",
      { Authorization: "Bearer token" },
      { name: "test" }
    );

    expect(result).toEqual({ id: 42 });
    expect(global.fetch).toHaveBeenCalledWith(
      "https://api.example.com/items",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ name: "test" })
      })
    );
  });

  it("retries on 429 with exponential backoff", async () => {
    (global.fetch as any)
      .mockResolvedValueOnce({
        ok: false,
        status: 429,
        headers: new Headers(),
        json: async () => ({ message: "Rate limited" })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: "success" })
      });

    const client = new HttpClient({ maxRetries: 3, retryDelayMs: 10 });
    const result = await client.get("https://api.example.com/test", {
      Authorization: "Bearer token"
    });

    expect(result).toEqual({ data: "success" });
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it("retries on 500 errors", async () => {
    (global.fetch as any)
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        headers: new Headers(),
        json: async () => ({ message: "Server error" })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: "recovered" })
      });

    const client = new HttpClient({ maxRetries: 3, retryDelayMs: 10 });
    const result = await client.get("https://api.example.com/test", {
      Authorization: "Bearer token"
    });

    expect(result).toEqual({ data: "recovered" });
  });

  it("throws on non-retryable error", async () => {
    (global.fetch as any).mockResolvedValue({
      ok: false,
      status: 404,
      headers: new Headers(),
      json: async () => ({ message: "Not found" })
    });

    const client = new HttpClient();
    await expect(
      client.get("https://api.example.com/missing", {
        Authorization: "Bearer token"
      })
    ).rejects.toThrow("Not found");
  });
});
