import { describe, it, expect, vi } from "vitest";
import { getRouteFieldsTool } from "../../../../src/tools/routes/get-route-fields.js";
import fixture from "../../../fixtures/formstack/route-fields.json";

describe("getRouteFieldsTool", () => {
  it("returns merge fields for a route", async () => {
    const mockFsAuth = {
      baseUrl: "https://www.webmerge.me/api",
      getAuthHeader: vi.fn().mockReturnValue("Basic abc123")
    };
    const mockHttp = { get: vi.fn().mockResolvedValue(fixture) };

    const result = await getRouteFieldsTool(
      { route_id: 789 },
      mockFsAuth as any,
      mockHttp as any
    );

    expect(result).toHaveLength(5);
    expect(result[3].name).toBe("StateCode");
  });
});
