import { z } from "zod";
import type { FormstackAuthManager } from "../../auth/formstack-auth-manager.js";
import type { HttpClient } from "../../util/http.js";
import type { FormstackDocumentField } from "../../types/formstack.js";

export const compareRouteFieldsInputSchema = z.object({
  route_id: z.number().describe("Formstack route ID")
});

export type CompareRouteFieldsInput = z.infer<typeof compareRouteFieldsInputSchema>;

export interface RouteFieldComparison {
  shared: string[];
  templateSpecific: Record<string, string[]>;
  allFields: string[];
}

export async function compareRouteFieldsTool(
  input: CompareRouteFieldsInput,
  fsAuth: FormstackAuthManager,
  http: HttpClient
): Promise<RouteFieldComparison> {
  const headers = { Authorization: fsAuth.getAuthHeader() };

  const route = await http.get<Record<string, unknown>>(
    `${fsAuth.baseUrl}/routes/${input.route_id}`,
    headers
  );

  const rules = (route.rules ?? []) as Array<{
    document_id: number;
    document_name: string;
  }>;

  const fieldEntries = await Promise.all(
    rules.map(async (rule) => {
      const fields = await http.get<FormstackDocumentField[]>(
        `${fsAuth.baseUrl}/documents/${rule.document_id}/fields`,
        headers
      );
      return [rule.document_name, new Set(fields.map((f) => f.name))] as const;
    })
  );
  const templateFields = new Map(fieldEntries);

  const allFieldSets = [...templateFields.values()];
  const allFieldNames = new Set(allFieldSets.flatMap((s) => [...s]));

  const shared = [...allFieldNames].filter((field) => allFieldSets.every((s) => s.has(field)));

  const templateSpecific: Record<string, string[]> = {};
  for (const [name, fields] of templateFields) {
    const specific = [...fields].filter((f) => !shared.includes(f));
    if (specific.length > 0) {
      templateSpecific[name] = specific;
    }
  }

  return {
    shared: shared.sort(),
    templateSpecific,
    allFields: [...allFieldNames].sort()
  };
}
