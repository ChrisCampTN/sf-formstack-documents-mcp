import { describe, it, expect, vi } from "vitest";
import { listDocumentsTool } from "../../../../src/tools/documents/list-documents.js";
import fixture from "../../../fixtures/formstack/documents-list.json";

describe("listDocumentsTool", () => {
  it("returns list of documents", async () => {
    const mockFormstackAuth = {
      baseUrl: "https://www.webmerge.me/api",
      getAuthHeader: vi.fn().mockReturnValue("Basic abc123")
    };
    const mockHttp = {
      get: vi.fn().mockResolvedValue(fixture)
    };

    const result = await listDocumentsTool(
      {},
      mockFormstackAuth as any,
      mockHttp as any
    );

    expect(result).toHaveLength(2);
    expect(result[0].name).toBe("Promissory Note");
    expect(mockHttp.get).toHaveBeenCalledWith(
      "https://www.webmerge.me/api/documents",
      expect.objectContaining({ Authorization: "Basic abc123" })
    );
  });

  it("passes search filter when provided", async () => {
    const mockFormstackAuth = {
      baseUrl: "https://www.webmerge.me/api",
      getAuthHeader: vi.fn().mockReturnValue("Basic abc123")
    };
    const mockHttp = {
      get: vi.fn().mockResolvedValue([fixture[0]])
    };

    await listDocumentsTool(
      { search: "Promissory" },
      mockFormstackAuth as any,
      mockHttp as any
    );

    expect(mockHttp.get).toHaveBeenCalledWith(
      "https://www.webmerge.me/api/documents?search=Promissory",
      expect.any(Object)
    );
  });
});
