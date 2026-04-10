import { describe, it, expect, vi } from "vitest";
import { listRoutesTool } from "../../../../src/tools/routes/list-routes.js";
import fixture from "../../../fixtures/formstack/routes-list.json";

describe("listRoutesTool", () => {
  it("returns list of routes", async () => {
    const mockFsAuth = {
      baseUrl: "https://www.webmerge.me/api",
      getAuthHeader: vi.fn().mockReturnValue("Basic abc123")
    };
    const mockHttp = {
      get: vi.fn().mockResolvedValue(fixture)
    };

    const result = await listRoutesTool({}, mockFsAuth as any, mockHttp as any);

    expect(result).toHaveLength(2);
    expect(result[0].name).toBe("Closing Documents");
  });
});
