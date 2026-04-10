import { z } from "zod";
import type { SfAuthManager } from "../../auth/sf-auth-manager.js";
import type { HttpClient } from "../../util/http.js";
import type { SfObjectDescribe } from "../../types/salesforce.js";

export const describeSfObjectInputSchema = z.object({
  target_org: z.string().describe("Salesforce org alias or username"),
  object_name: z
    .string()
    .regex(/^[A-Za-z]\w{0,39}$/, "Must be a valid Salesforce object API name")
    .describe("Salesforce object API name (e.g., Opportunity)")
});

export type DescribeSfObjectInput = z.infer<typeof describeSfObjectInputSchema>;

export async function describeSfObjectTool(
  input: DescribeSfObjectInput,
  sfAuth: SfAuthManager,
  http: HttpClient
): Promise<SfObjectDescribe> {
  const creds = await sfAuth.getOrgCredentials(input.target_org);
  return http.get<SfObjectDescribe>(
    `${creds.instanceUrl}/services/data/v66.0/sobjects/${input.object_name}/describe`,
    { Authorization: `Bearer ${creds.accessToken}` }
  );
}
