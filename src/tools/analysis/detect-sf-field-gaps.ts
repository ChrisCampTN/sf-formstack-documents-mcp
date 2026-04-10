import { z } from "zod";
import type { FieldMappingSuggestion } from "./suggest-field-mappings.js";

export const detectSfFieldGapsInputSchema = z.object({
  suggestions: z.array(
    z.object({
      mergeField: z.string(),
      suggestedSfField: z.string().nullable(),
      suggestedSfType: z.string().nullable(),
      confidence: z.string(),
      suggestedSfLabel: z.string().nullable()
    })
  ),
  existing_sf_field_names: z
    .array(z.string())
    .describe("Field names from describe_sf_object"),
  format_hints: z
    .array(
      z.object({
        mergeField: z.string(),
        formatHint: z.string()
      })
    )
    .optional()
});

interface SfFieldGapEntry {
  mergeField: string;
  suggestedSfField: string | null;
  suggestedSfFieldType: string | null;
}

export interface SfFieldGapResult {
  exists: SfFieldGapEntry[];
  needsCreation: SfFieldGapEntry[];
}

const FORMAT_TO_SF_TYPE: Record<string, string> = {
  date: "Date",
  currency: "Currency",
  percent: "Percent",
  number: "Number",
  text: "Text",
  email: "Email",
  phone: "Phone",
  url: "Url"
};

export function detectSfFieldGaps(
  suggestions: FieldMappingSuggestion[],
  existingSfFieldNames: string[],
  formatHints?: Array<{ mergeField: string; formatHint: string }>
): SfFieldGapResult {
  const existingSet = new Set(existingSfFieldNames);
  const hintMap = new Map(
    (formatHints ?? []).map((h) => [h.mergeField, h.formatHint])
  );

  const exists: SfFieldGapEntry[] = [];
  const needsCreation: SfFieldGapEntry[] = [];

  for (const suggestion of suggestions) {
    if (
      suggestion.suggestedSfField &&
      existingSet.has(suggestion.suggestedSfField)
    ) {
      exists.push({
        mergeField: suggestion.mergeField,
        suggestedSfField: suggestion.suggestedSfField,
        suggestedSfFieldType: suggestion.suggestedSfType
      });
    } else {
      const hint = hintMap.get(suggestion.mergeField);
      needsCreation.push({
        mergeField: suggestion.mergeField,
        suggestedSfField: suggestion.suggestedSfField,
        suggestedSfFieldType: hint ? (FORMAT_TO_SF_TYPE[hint] ?? "Text") : null
      });
    }
  }

  return { exists, needsCreation };
}
