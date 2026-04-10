import { z } from "zod";
import type { FormstackAuthManager } from "../../auth/formstack-auth-manager.js";
import type { HttpClient } from "../../util/http.js";
import type { FormstackRoute } from "../../types/formstack.js";

export const listRoutesInputSchema = z.object({});

export type ListRoutesInput = z.infer<typeof listRoutesInputSchema>;

export async function listRoutesTool(
  _input: ListRoutesInput,
  fsAuth: FormstackAuthManager,
  http: HttpClient
): Promise<FormstackRoute[]> {
  return http.get<FormstackRoute[]>(`${fsAuth.baseUrl}/routes`, {
    Authorization: fsAuth.getAuthHeader()
  });
}
