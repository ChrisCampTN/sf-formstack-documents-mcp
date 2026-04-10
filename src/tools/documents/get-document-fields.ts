import { z } from "zod";
import type { FormstackAuthManager } from "../../auth/formstack-auth-manager.js";
import type { HttpClient } from "../../util/http.js";
import type { FormstackDocumentField } from "../../types/formstack.js";

export const getDocumentFieldsInputSchema = z.object({
  document_id: z.number().describe("Formstack document ID")
});

export type GetDocumentFieldsInput = z.infer<
  typeof getDocumentFieldsInputSchema
>;

export async function getDocumentFieldsTool(
  input: GetDocumentFieldsInput,
  fsAuth: FormstackAuthManager,
  http: HttpClient
): Promise<FormstackDocumentField[]> {
  return http.get<FormstackDocumentField[]>(
    `${fsAuth.baseUrl}/documents/${input.document_id}/fields`,
    { Authorization: fsAuth.getAuthHeader() }
  );
}
