import { z } from "zod";

export const suggestFieldMappingsInputSchema = z.object({
  merge_fields: z.array(z.string()).describe("Unmapped merge field names"),
  sf_fields: z
    .array(
      z.object({
        name: z.string(),
        label: z.string(),
        type: z.string()
      })
    )
    .describe("Available SF fields from describe"),
  existing_mappings: z
    .array(
      z.object({
        webm__Webmerge_Field_Name__c: z.string(),
        webm__Salesforce_Field_Name__c: z.string()
      })
    )
    .optional()
    .describe("Existing field mappings for pattern matching")
});

export interface FieldMappingSuggestion {
  mergeField: string;
  suggestedSfField: string | null;
  suggestedSfLabel: string | null;
  suggestedSfType: string | null;
  confidence: "exact_match" | "name_match" | "label_match" | "no_match";
}

export function suggestFieldMappings(
  mergeFields: string[],
  sfFields: Array<{ name: string; label: string; type: string }>,
  existingMappings: Array<{
    webm__Webmerge_Field_Name__c: string;
    webm__Salesforce_Field_Name__c: string;
  }>
): FieldMappingSuggestion[] {
  const existingMap = new Map(
    existingMappings.map((m) => [
      m.webm__Webmerge_Field_Name__c,
      m.webm__Salesforce_Field_Name__c
    ])
  );

  return mergeFields.map((mergeField) => {
    // 1. Check existing mapping patterns first
    const existingMatch = existingMap.get(mergeField);
    if (existingMatch) {
      const sf = sfFields.find((f) => f.name === existingMatch);
      return {
        mergeField,
        suggestedSfField: existingMatch,
        suggestedSfLabel: sf?.label ?? null,
        suggestedSfType: sf?.type ?? null,
        confidence: "exact_match" as const
      };
    }

    // 2. Try exact name match (with/without __c suffix)
    const nameMatch = sfFields.find(
      (f) =>
        f.name === mergeField ||
        f.name === `${mergeField}__c` ||
        f.name.replace(/__c$/, "") === mergeField
    );
    if (nameMatch) {
      return {
        mergeField,
        suggestedSfField: nameMatch.name,
        suggestedSfLabel: nameMatch.label,
        suggestedSfType: nameMatch.type,
        confidence: "name_match" as const
      };
    }

    // 3. Try label match (case-insensitive, spaces removed)
    const normalizedMerge = mergeField.toLowerCase().replace(/[_\s]/g, "");
    const labelMatch = sfFields.find(
      (f) => f.label.toLowerCase().replace(/[_\s]/g, "") === normalizedMerge
    );
    if (labelMatch) {
      return {
        mergeField,
        suggestedSfField: labelMatch.name,
        suggestedSfLabel: labelMatch.label,
        suggestedSfType: labelMatch.type,
        confidence: "label_match" as const
      };
    }

    // 4. No match
    return {
      mergeField,
      suggestedSfField: null,
      suggestedSfLabel: null,
      suggestedSfType: null,
      confidence: "no_match" as const
    };
  });
}
