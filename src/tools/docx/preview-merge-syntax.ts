import { z } from "zod";

export const previewMergeSyntaxInputSchema = z.object({
  replacements: z.array(
    z.object({
      placeholder: z.string().describe("The example text from <<placeholder>>"),
      mergeFieldName: z.string().describe("The Formstack merge variable name"),
      format: z
        .string()
        .optional()
        .describe('PHP format string (e.g., date:"m/d/Y")')
    })
  )
});

export type PreviewMergeSyntaxInput = z.infer<
  typeof previewMergeSyntaxInputSchema
>;

export interface MergeSyntaxPreview {
  original: string;
  replacement: string;
  placeholder: string;
  mergeFieldName: string;
}

export function previewMergeSyntax(
  replacements: Array<{
    placeholder: string;
    mergeFieldName: string;
    format?: string;
  }>
): MergeSyntaxPreview[] {
  return replacements.map((r) => {
    const mergeSyntax = r.format
      ? `{$${r.mergeFieldName}|${r.format}}`
      : `{$${r.mergeFieldName}}`;

    return {
      original: `<<${r.placeholder}>>`,
      replacement: mergeSyntax,
      placeholder: r.placeholder,
      mergeFieldName: r.mergeFieldName
    };
  });
}
