import { z } from "zod";
import type { FormstackAuthManager } from "../../auth/formstack-auth-manager.js";
import type { HttpClient } from "../../util/http.js";
import type { FormstackDocument } from "../../types/formstack.js";

export const listDocumentsInputSchema = z.object({
  search: z.string().optional().describe("Filter documents by name"),
  folder: z.number().optional().describe("Filter by folder ID")
});

export type ListDocumentsInput = z.infer<typeof listDocumentsInputSchema>;

export async function listDocumentsTool(
  input: ListDocumentsInput,
  fsAuth: FormstackAuthManager,
  http: HttpClient
): Promise<FormstackDocument[]> {
  const params = new URLSearchParams();
  if (input.search) params.set("search", input.search);
  if (input.folder) params.set("folder", String(input.folder));

  const query = params.toString();
  const url = `${fsAuth.baseUrl}/documents${query ? `?${query}` : ""}`;

  return http.get<FormstackDocument[]>(url, {
    Authorization: fsAuth.getAuthHeader()
  });
}
