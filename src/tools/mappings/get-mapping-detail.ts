import { z } from "zod";
import type { SfAuthManager } from "../../auth/sf-auth-manager.js";
import type { HttpClient } from "../../util/http.js";
import type { SoqlQueryResult } from "../../types/salesforce.js";

export const getMappingDetailInputSchema = z.object({
  target_org: z.string().describe("Salesforce org alias or username"),
  mapping_id: z
    .string()
    .regex(/^[a-zA-Z0-9]{15,18}$/, "Must be a valid Salesforce record ID")
    .describe("webm__Webmerge_Mapping__c record ID")
});

export type GetMappingDetailInput = z.infer<typeof getMappingDetailInputSchema>;

const QUERY = `SELECT Id, Name, webm__Salesforce_Object_Name__c, webm__Webmerge_Document_Id__c, webm__Webmerge_Document_Key__c, webm__Webmerge_Document_Name__c, webm__Webmerge_Document_Type__c, webm__Active__c, webm__Autogenerate__c, webm__Evaluation_Criteria__c, webm__Filter__c, webm__Save_Attachment__c, webm__Save_File__c, webm__Test_Mode__c, (SELECT Id, webm__Salesforce_Field_Id__c, webm__Salesforce_Field_Name__c, webm__Webmerge_Field_Id__c, webm__Webmerge_Field_Name__c, webm__isChildRelationship__c, webm__Text_Input_Label__c FROM webm__Field_Mappings__r) FROM webm__Webmerge_Mapping__c WHERE Id = '{ID}'`;

export async function getMappingDetailTool(
  input: GetMappingDetailInput,
  sfAuth: SfAuthManager,
  http: HttpClient
): Promise<Record<string, unknown>> {
  const creds = await sfAuth.getOrgCredentials(input.target_org);
  const soql = QUERY.replace("{ID}", input.mapping_id);
  const url = `${creds.instanceUrl}/services/data/v66.0/query/?q=${encodeURIComponent(soql)}`;
  const result = await http.get<SoqlQueryResult>(url, {
    Authorization: `Bearer ${creds.accessToken}`
  });
  if (result.records.length === 0) {
    throw new Error(`Mapping not found: ${input.mapping_id}`);
  }
  return result.records[0];
}
