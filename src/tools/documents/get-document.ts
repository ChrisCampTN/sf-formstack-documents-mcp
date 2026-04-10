import { z } from "zod";
import type { FormstackAuthManager } from "../../auth/formstack-auth-manager.js";
import type { HttpClient } from "../../util/http.js";
import type { FormstackDocument } from "../../types/formstack.js";

export const getDocumentInputSchema = z.object({
  document_id: z.number().describe("Formstack document ID")
});

export type GetDocumentInput = z.infer<typeof getDocumentInputSchema>;

export async function getDocumentTool(
  input: GetDocumentInput,
  fsAuth: FormstackAuthManager,
  http: HttpClient
): Promise<FormstackDocument> {
  return http.get<FormstackDocument>(
    `${fsAuth.baseUrl}/documents/${input.document_id}`,
    { Authorization: fsAuth.getAuthHeader() }
  );
}
