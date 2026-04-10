import { z } from "zod";
import type { FormstackAuthManager } from "../../auth/formstack-auth-manager.js";
import type { HttpClient } from "../../util/http.js";
import type { FormstackDocumentField } from "../../types/formstack.js";

export const getRouteFieldsInputSchema = z.object({
  route_id: z.number().describe("Formstack route ID")
});

export type GetRouteFieldsInput = z.infer<typeof getRouteFieldsInputSchema>;

export async function getRouteFieldsTool(
  input: GetRouteFieldsInput,
  fsAuth: FormstackAuthManager,
  http: HttpClient
): Promise<FormstackDocumentField[]> {
  return http.get<FormstackDocumentField[]>(
    `${fsAuth.baseUrl}/routes/${input.route_id}/fields`,
    { Authorization: fsAuth.getAuthHeader() }
  );
}
