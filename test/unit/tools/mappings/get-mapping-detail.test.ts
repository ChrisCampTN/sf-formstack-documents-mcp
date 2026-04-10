import { describe, it, expect, vi } from "vitest";
import { getMappingDetailTool } from "../../../../src/tools/mappings/get-mapping-detail.js";
import fixture from "../../../fixtures/salesforce/mapping-detail.json";

describe("getMappingDetailTool", () => {
  it("returns mapping with child field mappings", async () => {
    const mockSfAuth = {
      getOrgCredentials: vi.fn().mockResolvedValue({
        accessToken: "token",
        instanceUrl: "https://myorg.my.salesforce.com",
        username: "admin@myorg.com"
      })
    };
    const mockHttp = {
      get: vi
        .fn()
        .mockResolvedValue({ totalSize: 1, done: true, records: [fixture] })
    };

    const result = await getMappingDetailTool(
      { target_org: "TestOrg", mapping_id: "a0P000001" },
      mockSfAuth as any,
      mockHttp as any
    );

    expect(result.Name).toBe("Promissory Note Mapping");
    expect(
      (result.webm__Field_Mappings__r as any).records
    ).toHaveLength(3);
  });

  it("throws when mapping not found", async () => {
    const mockSfAuth = {
      getOrgCredentials: vi.fn().mockResolvedValue({
        accessToken: "token",
        instanceUrl: "https://myorg.my.salesforce.com",
        username: "admin@myorg.com"
      })
    };
    const mockHttp = {
      get: vi
        .fn()
        .mockResolvedValue({ totalSize: 0, done: true, records: [] })
    };

    await expect(
      getMappingDetailTool(
        { target_org: "TestOrg", mapping_id: "a0P000000000000AAA" },
        mockSfAuth as any,
        mockHttp as any
      )
    ).rejects.toThrow("Mapping not found");
  });
});
