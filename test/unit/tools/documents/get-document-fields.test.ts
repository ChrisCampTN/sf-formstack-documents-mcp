import { describe, it, expect, vi } from "vitest";
import { getDocumentFieldsTool } from "../../../../src/tools/documents/get-document-fields.js";
import fixture from "../../../fixtures/formstack/document-fields.json";

describe("getDocumentFieldsTool", () => {
  it("returns merge fields for a document", async () => {
    const mockFsAuth = {
      baseUrl: "https://www.webmerge.me/api",
      getAuthHeader: vi.fn().mockReturnValue("Basic abc123")
    };
    const mockHttp = {
      get: vi.fn().mockResolvedValue(fixture)
    };

    const result = await getDocumentFieldsTool(
      { document_id: 123456 },
      mockFsAuth as any,
      mockHttp as any
    );

    expect(result).toHaveLength(6);
    expect(result[0].name).toBe("BorrowerFullName");
    expect(mockHttp.get).toHaveBeenCalledWith(
      "https://www.webmerge.me/api/documents/123456/fields",
      expect.any(Object)
    );
  });

  it("propagates HTTP errors", async () => {
    const mockFsAuth = {
      baseUrl: "https://www.webmerge.me/api",
      getAuthHeader: vi.fn().mockReturnValue("Basic abc123")
    };
    const mockHttp = {
      get: vi.fn().mockRejectedValue(new Error("Not found"))
    };

    await expect(
      getDocumentFieldsTool(
        { document_id: 999 },
        mockFsAuth as any,
        mockHttp as any
      )
    ).rejects.toThrow("Not found");
  });
});
