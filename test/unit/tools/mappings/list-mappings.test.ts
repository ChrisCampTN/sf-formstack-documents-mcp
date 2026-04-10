import { describe, it, expect, vi } from "vitest";
import { listMappingsTool } from "../../../../src/tools/mappings/list-mappings.js";
import fixture from "../../../fixtures/salesforce/mapping-list.json";

describe("listMappingsTool", () => {
  it("returns list of SF mappings", async () => {
    const mockSfAuth = {
      getOrgCredentials: vi.fn().mockResolvedValue({
        accessToken: "token",
        instanceUrl: "https://myorg.my.salesforce.com",
        username: "admin@myorg.com"
      })
    };
    const mockHttp = {
      get: vi.fn().mockResolvedValue(fixture)
    };

    const result = await listMappingsTool(
      { target_org: "TestOrg" },
      mockSfAuth as any,
      mockHttp as any
    );

    expect(result.records).toHaveLength(2);
    expect(result.records[0].Name).toBe("Promissory Note Mapping");
  });

  it("builds correct SOQL query URL", async () => {
    const mockSfAuth = {
      getOrgCredentials: vi.fn().mockResolvedValue({
        accessToken: "token",
        instanceUrl: "https://myorg.my.salesforce.com",
        username: "admin@myorg.com"
      })
    };
    const mockHttp = {
      get: vi.fn().mockResolvedValue({ totalSize: 0, done: true, records: [] })
    };

    await listMappingsTool(
      { target_org: "TestOrg" },
      mockSfAuth as any,
      mockHttp as any
    );

    const calledUrl = mockHttp.get.mock.calls[0][0];
    expect(calledUrl).toContain("/services/data/v66.0/query/?q=");
    expect(calledUrl).toContain("webm__Webmerge_Mapping__c");
  });
});
