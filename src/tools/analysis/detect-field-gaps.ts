import { z } from "zod";

export const detectFieldGapsInputSchema = z.object({
  merge_fields: z
    .array(z.string())
    .describe("Merge field names from Formstack template/route"),
  mapped_fields: z
    .array(z.string())
    .describe("Webmerge field names from SF field mappings")
});

export type DetectFieldGapsInput = z.infer<typeof detectFieldGapsInputSchema>;

export interface FieldGapResult {
  mapped: string[];
  unmapped: string[];
  total: number;
  mappedCount: number;
  unmappedCount: number;
}

export function detectFieldGaps(
  mergeFields: string[],
  mappedFields: string[]
): FieldGapResult {
  const mappedSet = new Set(mappedFields);
  const mapped = mergeFields.filter((f) => mappedSet.has(f));
  const unmapped = mergeFields.filter((f) => !mappedSet.has(f));

  return {
    mapped,
    unmapped,
    total: mergeFields.length,
    mappedCount: mapped.length,
    unmappedCount: unmapped.length
  };
}
