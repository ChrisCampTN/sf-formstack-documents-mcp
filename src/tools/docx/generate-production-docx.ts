import { z } from "zod";
import PizZip from "pizzip";
import fs from "fs";
import path from "path";

export const generateProductionDocxInputSchema = z.object({
  source_path: z
    .string()
    .regex(/\.docx$/i, "Source file must have a .docx extension")
    .describe("Path to source DOCX with <<placeholders>>"),
  output_path: z
    .string()
    .regex(/\.docx$/i, "Output file must have a .docx extension")
    .describe("Path for the production DOCX output"),
  replacements: z.array(
    z.object({
      placeholder: z.string(),
      mergeFieldName: z.string(),
      format: z.string().optional()
    })
  )
});

export type GenerateProductionDocxInput = z.infer<typeof generateProductionDocxInputSchema>;

export interface GenerateResult {
  buffer: Buffer;
  replacementCount: number;
  partsModified: string[];
}

function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function generateProductionDocx(
  sourceBuffer: Buffer,
  replacements: Array<{
    placeholder: string;
    mergeFieldName: string;
    format?: string;
  }>
): GenerateResult {
  let zip: PizZip;
  try {
    zip = new PizZip(sourceBuffer);
  } catch {
    throw new Error("Failed to parse DOCX file. Ensure the file is a valid .docx document.");
  }

  let totalReplacements = 0;
  const partsModified: string[] = [];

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

export async function generateProductionDocxTool(input: GenerateProductionDocxInput): Promise<{
  replacementCount: number;
  partsModified: string[];
  outputPath: string;
}> {
  if (path.resolve(input.source_path) === path.resolve(input.output_path)) {
    throw new Error(
      "output_path must differ from source_path — source templates must not be overwritten"
    );
  }

  let sourceBuffer: Buffer;
  try {
    sourceBuffer = fs.readFileSync(input.source_path);
  } catch {
    throw new Error(`File not found: ${input.source_path}`);
  }

  const result = generateProductionDocx(sourceBuffer, input.replacements);
  fs.writeFileSync(input.output_path, result.buffer);
  return {
    replacementCount: result.replacementCount,
    partsModified: result.partsModified,
    outputPath: input.output_path
  };
}
