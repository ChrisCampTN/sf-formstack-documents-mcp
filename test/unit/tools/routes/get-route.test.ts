import { describe, it, expect, vi } from "vitest";
import { getRouteTool } from "../../../../src/tools/routes/get-route.js";
import fixture from "../../../fixtures/formstack/route-detail.json";

describe("getRouteTool", () => {
  it("returns route details with rules", async () => {
    const mockFsAuth = {
      baseUrl: "https://www.webmerge.me/api",
      getAuthHeader: vi.fn().mockReturnValue("Basic abc123")
    };
    const mockHttp = { get: vi.fn().mockResolvedValue(fixture) };

    const result = await getRouteTool(
      { route_id: 789 },
      mockFsAuth as any,
      mockHttp as any
    );

    expect(result.name).toBe("Closing Documents");
    expect((result.rules as any[]).length).toBe(2);
  });

  it("propagates HTTP errors", async () => {
    const mockFsAuth = {
      baseUrl: "https://www.webmerge.me/api",
      getAuthHeader: vi.fn().mockReturnValue("Basic abc123")
    };
    const mockHttp = { get: vi.fn().mockRejectedValue(new Error("Not found")) };

    await expect(
      getRouteTool({ route_id: 999 }, mockFsAuth as any, mockHttp as any)
    ).rejects.toThrow("Not found");
  });
});
