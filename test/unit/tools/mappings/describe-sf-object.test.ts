import { describe, it, expect, vi } from "vitest";
import { describeSfObjectTool } from "../../../../src/tools/mappings/describe-sf-object.js";
import fixture from "../../../fixtures/salesforce/object-describe.json";

describe("describeSfObjectTool", () => {
  it("returns object describe with fields and child relationships", async () => {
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

    const result = await describeSfObjectTool(
      { target_org: "TestOrg", object_name: "Opportunity" },
      mockSfAuth as any,
      mockHttp as any
    );

    expect(result.name).toBe("Opportunity");
    expect(result.fields.length).toBeGreaterThan(0);
    expect(result.childRelationships).toHaveLength(2);
  });

  it("propagates HTTP errors", async () => {
    const mockSfAuth = {
      getOrgCredentials: vi.fn().mockResolvedValue({
        accessToken: "token",
        instanceUrl: "https://myorg.my.salesforce.com",
        username: "admin@myorg.com"
      })
    };
    const mockHttp = {
      get: vi.fn().mockRejectedValue(new Error("Not found"))
    };

    await expect(
      describeSfObjectTool(
        { target_org: "TestOrg", object_name: "FakeObject" },
        mockSfAuth as any,
        mockHttp as any
      )
    ).rejects.toThrow("Not found");
  });
});
