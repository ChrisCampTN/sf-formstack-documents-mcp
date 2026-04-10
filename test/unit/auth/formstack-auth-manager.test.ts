import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { FormstackAuthManager } from "../../../src/auth/formstack-auth-manager.js";

describe("FormstackAuthManager", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("returns base URL", () => {
    const auth = new FormstackAuthManager("testkey", "testsecret");
    expect(auth.baseUrl).toBe("https://www.webmerge.me/api");
  });

  it("returns Authorization header for Basic auth", () => {
    const auth = new FormstackAuthManager("mykey", "mysecret");
    const header = auth.getAuthHeader();
    const expected =
      "Basic " + Buffer.from("mykey:mysecret").toString("base64");
    expect(header).toBe(expected);
  });

  it("creates from environment variables", () => {
    process.env.FORMSTACK_DOCS_API_KEY = "envkey";
    process.env.FORMSTACK_DOCS_API_SECRET = "envsecret";
    const auth = FormstackAuthManager.fromEnv();
    const header = auth!.getAuthHeader();
    const expected =
      "Basic " + Buffer.from("envkey:envsecret").toString("base64");
    expect(header).toBe(expected);
  });

  it("returns null from fromEnv when env vars missing", () => {
    delete process.env.FORMSTACK_DOCS_API_KEY;
    delete process.env.FORMSTACK_DOCS_API_SECRET;
    const auth = FormstackAuthManager.fromEnv();
    expect(auth).toBeNull();
  });
});
