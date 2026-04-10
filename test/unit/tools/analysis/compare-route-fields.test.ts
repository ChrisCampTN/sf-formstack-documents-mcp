import { describe, it, expect, vi } from "vitest";
import { compareRouteFieldsTool } from "../../../../src/tools/analysis/compare-route-fields.js";

describe("compareRouteFieldsTool", () => {
  it("identifies shared and template-specific fields", async () => {
    const mockFsAuth = {
      baseUrl: "https://www.webmerge.me/api",
      getAuthHeader: vi.fn().mockReturnValue("Basic abc123")
    };
    const mockHttp = {
      get: vi
        .fn()
        .mockResolvedValueOnce({
          id: 789,
          name: "Closing Documents",
          rules: [
            { document_id: 100, document_name: "Mortgage - GA" },
            { document_id: 101, document_name: "Mortgage - AL" }
          ]
        })
        .mockResolvedValueOnce([
          { id: 1, key: "BorrowerName", name: "BorrowerName" },
          { id: 2, key: "LoanAmount", name: "LoanAmount" },
          { id: 3, key: "GASpecificField", name: "GASpecificField" }
        ])
        .mockResolvedValueOnce([
          { id: 1, key: "BorrowerName", name: "BorrowerName" },
          { id: 2, key: "LoanAmount", name: "LoanAmount" },
          { id: 4, key: "ALSpecificField", name: "ALSpecificField" }
        ])
    };

    const result = await compareRouteFieldsTool(
      { route_id: 789 },
      mockFsAuth as any,
      mockHttp as any
    );

    expect(result.shared).toContain("BorrowerName");
    expect(result.shared).toContain("LoanAmount");
    expect(result.templateSpecific["Mortgage - GA"]).toContain(
      "GASpecificField"
    );
    expect(result.templateSpecific["Mortgage - AL"]).toContain(
      "ALSpecificField"
    );
  });
});
