import { describe, it, expect, vi } from "vitest";
import { getDocumentTool } from "../../../../src/tools/documents/get-document.js";
import fixture from "../../../fixtures/formstack/document-detail.json";

describe("getDocumentTool", () => {
  it("returns document details", async () => {
    const mockFsAuth = {
      baseUrl: "https://www.webmerge.me/api",
      getAuthHeader: vi.fn().mockReturnValue("Basic abc123")
    };
    const mockHttp = {
      get: vi.fn().mockResolvedValue(fixture)
    };

    const result = await getDocumentTool(
      { document_id: 123456 },
      mockFsAuth as any,
      mockHttp as any
    );

    expect(result.name).toBe("Promissory Note");
    expect(result.id).toBe(123456);
    expect(mockHttp.get).toHaveBeenCalledWith(
      "https://www.webmerge.me/api/documents/123456",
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
      getDocumentTool({ document_id: 999 }, mockFsAuth as any, mockHttp as any)
    ).rejects.toThrow("Not found");
  });
});
