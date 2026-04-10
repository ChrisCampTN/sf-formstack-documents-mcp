import { z } from "zod";
import type { FormstackAuthManager } from "../../auth/formstack-auth-manager.js";
import type { HttpClient } from "../../util/http.js";

export const getRouteInputSchema = z.object({
  route_id: z.number().describe("Formstack route ID")
});

export type GetRouteInput = z.infer<typeof getRouteInputSchema>;

export async function getRouteTool(
  input: GetRouteInput,
  fsAuth: FormstackAuthManager,
  http: HttpClient
): Promise<Record<string, unknown>> {
  return http.get<Record<string, unknown>>(
    `${fsAuth.baseUrl}/routes/${input.route_id}`,
    { Authorization: fsAuth.getAuthHeader() }
  );
}
