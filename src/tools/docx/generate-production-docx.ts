import { z } from "zod";
import PizZip from "pizzip";
import fs from "fs";

export const generateProductionDocxInputSchema = z.object({
  source_path: z.string().describe("Path to source DOCX with <<placeholders>>"),
  output_path: z.string().describe("Path for the production DOCX output"),
  replacements: z.array(
    z.object({
      placeholder: z.string(),
      mergeFieldName: z.string(),
      format: z.string().optional()
    })
  )
});

export type GenerateProductionDocxInput = z.infer<
  typeof generateProductionDocxInputSchema
>;

export interface GenerateResult {
  buffer: Buffer;
  replacementCount: number;
  partsModified: string[];
}

export function generateProductionDocx(
  sourceBuffer: Buffer,
  replacements: Array<{
    placeholder: string;
    mergeFieldName: string;
    format?: string;
  }>
): GenerateResult {
  const zip = new PizZip(sourceBuffer);
  let totalReplacements = 0;
  const partsModified: string[] = [];

  function escapeXml(text: string): string {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  const replacementMap = new Map<string, string>();
  for (const r of replacements) {
    const mergeSyntax =
      r.mergeFieldName === "endeach"
        ? "{$endeach}"
        : r.mergeFieldName.startsWith("each ")
          ? `{$${r.mergeFieldName}}`
          : r.format
            ? `{$${r.mergeFieldName}|${r.format}}`
            : `{$${r.mergeFieldName}}`;
    // Search for XML-escaped version in the document XML
    const xmlEscapedOriginal = escapeXml(`<<${r.placeholder}>>`);
    replacementMap.set(xmlEscapedOriginal, mergeSyntax);
  }

  const xmlParts = Object.keys(zip.files).filter((name) =>
    name.match(/^word\/(document|header\d+|footer\d+)\.xml$/)
  );

  for (const partName of xmlParts) {
    let xml = zip.file(partName)!.asText();
    let modified = false;

    for (const [original, replacement] of replacementMap) {
      if (xml.includes(original)) {
        const count = xml.split(original).length - 1;
        xml = xml.replaceAll(original, replacement);
        modified = true;
        totalReplacements += count;
      }
    }

    if (modified) {
      zip.file(partName, xml);
      partsModified.push(partName);
    }
  }

  return {
    buffer: zip.generate({ type: "nodebuffer" }),
    replacementCount: totalReplacements,
    partsModified
  };
}

export async function generateProductionDocxTool(
  input: GenerateProductionDocxInput
): Promise<{
  replacementCount: number;
  partsModified: string[];
  outputPath: string;
}> {
  const sourceBuffer = fs.readFileSync(input.source_path);
  const result = generateProductionDocx(sourceBuffer, input.replacements);
  fs.writeFileSync(input.output_path, result.buffer);
  return {
    replacementCount: result.replacementCount,
    partsModified: result.partsModified,
    outputPath: input.output_path
  };
}
