import { z } from "zod";
import type { SfAuthManager } from "../../auth/sf-auth-manager.js";
import type { HttpClient } from "../../util/http.js";
import type { SoqlQueryResult } from "../../types/salesforce.js";

export const listMappingsInputSchema = z.object({
  target_org: z.string().describe("Salesforce org alias or username")
});

export type ListMappingsInput = z.infer<typeof listMappingsInputSchema>;

const QUERY = `SELECT Id, Name, webm__Salesforce_Object_Name__c, webm__Webmerge_Document_Id__c, webm__Webmerge_Document_Key__c, webm__Webmerge_Document_Name__c, webm__Webmerge_Document_Type__c, webm__Active__c, (SELECT Id FROM webm__Field_Mappings__r) FROM webm__Webmerge_Mapping__c ORDER BY Name`;

export async function listMappingsTool(
  input: ListMappingsInput,
  sfAuth: SfAuthManager,
  http: HttpClient
): Promise<SoqlQueryResult> {
  const creds = await sfAuth.getOrgCredentials(input.target_org);
  const url = `${creds.instanceUrl}/services/data/v66.0/query/?q=${encodeURIComponent(QUERY)}`;
  return http.get<SoqlQueryResult>(url, {
    Authorization: `Bearer ${creds.accessToken}`
  });
}
