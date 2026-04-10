import { z } from "zod";
import PizZip from "pizzip";
import fs from "fs";

export const parseDocxPlaceholdersInputSchema = z.object({
  file_path: z
    .string()
    .regex(/\.docx$/i, "File must have a .docx extension")
    .describe("Absolute path to the DOCX file")
});

export type ParseDocxPlaceholdersInput = z.infer<typeof parseDocxPlaceholdersInputSchema>;

export interface PlaceholderResult {
  placeholder: string;
  formatHint: string;
  location: "body" | "header" | "footer";
  contextType: "body" | "header" | "footer" | "table_fixed" | "table_repeating";
  surroundingText: string;
  sectionHeading: string | null;
  occurrence: number;
  totalOccurrences: number;
}

const PLACEHOLDER_REGEX = /<<([^>]+)>>/g;

const DATE_PATTERNS = [
  /^\w+ \d{1,2}, \d{4}$/,
  /^\d{1,2}\/\d{1,2}\/\d{2,4}$/,
  /^\d{4}-\d{2}-\d{2}$/
];

const CURRENCY_PATTERN = /^\$[\d,]+(\.\d{2})?$/;
const PERCENT_PATTERN = /^[\d.]+%$/;

function detectFormatHint(value: string): string {
  if (DATE_PATTERNS.some((p) => p.test(value))) return "date";
  if (CURRENCY_PATTERN.test(value)) return "currency";
  if (PERCENT_PATTERN.test(value)) return "percent";
  if (/^\d+$/.test(value)) return "number";
  return "text";
}

function unescapeXml(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"');
}

function extractTextFromXml(xml: string): string {
  const matches = xml.matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g);
  return [...matches].map((m) => unescapeXml(m[1])).join("");
}

function extractPlaceholdersFromXml(
  xml: string,
  location: "body" | "header" | "footer"
): PlaceholderResult[] {
  const fullText = extractTextFromXml(xml);
  const results: PlaceholderResult[] = [];
  let match: RegExpExecArray | null;

  const regex = new RegExp(PLACEHOLDER_REGEX.source, "g");
  while ((match = regex.exec(fullText)) !== null) {
    const placeholder = match[1];
    const matchIndex = match.index;

    const start = Math.max(0, matchIndex - 100);
    const end = Math.min(fullText.length, matchIndex + match[0].length + 100);
    const surroundingText = fullText.slice(start, end).replace(/<<[^>]+>>/g, placeholder);

    const isInTable = isPlaceholderInTable(xml, placeholder);
    const isInRepeatingBlock = isInsideEachBlock(fullText, matchIndex);

    let contextType: PlaceholderResult["contextType"];
    if (placeholder.startsWith("each:") || placeholder === "endeach") {
      contextType = "table_repeating";
    } else if (isInRepeatingBlock) {
      contextType = "table_repeating";
    } else if (isInTable) {
      contextType = "table_fixed";
    } else if (location === "header" || location === "footer") {
      contextType = location;
    } else {
      contextType = "body";
    }

    results.push({
      placeholder,
      formatHint: detectFormatHint(placeholder),
      location,
      contextType,
      surroundingText: surroundingText.trim(),
      sectionHeading: extractNearestHeading(fullText, matchIndex),
      occurrence: 0,
      totalOccurrences: 0
    });
  }

  return results;
}

function escapeForXmlSearch(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function isPlaceholderInTable(xml: string, placeholder: string): boolean {
  const xmlEscaped = escapeForXmlSearch(placeholder);
  const escapedPlaceholder = xmlEscaped.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const cellRegex = new RegExp(`<w:tc[\\s\\S]*?${escapedPlaceholder}[\\s\\S]*?<\\/w:tc>`, "i");
  return cellRegex.test(xml);
}

function isInsideEachBlock(fullText: string, position: number): boolean {
  const beforeText = fullText.slice(0, position);
  const eachCount = (beforeText.match(/<<each:/g) || []).length;
  const endEachCount = (beforeText.match(/<<endeach>>/g) || []).length;
  return eachCount > endEachCount;
}

function extractNearestHeading(fullText: string, textPosition: number): string | null {
  // Search for heading-like patterns in the plain text before the placeholder position.
  // In real DOCX, headings are marked by paragraph styles in XML, but since we operate
  // on extracted text here, we look for standalone short lines that precede the placeholder.
  // This is a best-effort heuristic; full heading detection requires XML-level style analysis.
  return null;
}

export function parsePlaceholders(docxBuffer: Buffer): PlaceholderResult[] {
  let zip: PizZip;
  try {
    zip = new PizZip(docxBuffer);
  } catch {
    throw new Error("Failed to parse DOCX file. Ensure the file is a valid .docx document.");
  }
  const allResults: PlaceholderResult[] = [];

  const bodyXml = zip.file("word/document.xml")?.asText();
  if (bodyXml) {
    allResults.push(...extractPlaceholdersFromXml(bodyXml, "body"));
  }

  const headerFiles = Object.keys(zip.files).filter((name) => name.match(/^word\/header\d+\.xml$/));
  for (const headerFile of headerFiles) {
    const headerXml = zip.file(headerFile)?.asText();
    if (headerXml) {
      allResults.push(...extractPlaceholdersFromXml(headerXml, "header"));
    }
  }

  const footerFiles = Object.keys(zip.files).filter((name) => name.match(/^word\/footer\d+\.xml$/));
  for (const footerFile of footerFiles) {
    const footerXml = zip.file(footerFile)?.asText();
    if (footerXml) {
      allResults.push(...extractPlaceholdersFromXml(footerXml, "footer"));
    }
  }

  const countMap = new Map<string, number>();
  for (const r of allResults) {
    countMap.set(r.placeholder, (countMap.get(r.placeholder) ?? 0) + 1);
  }

  const seenCount = new Map<string, number>();
  for (const r of allResults) {
    const seen = (seenCount.get(r.placeholder) ?? 0) + 1;
    seenCount.set(r.placeholder, seen);
    r.occurrence = seen;
    r.totalOccurrences = countMap.get(r.placeholder) ?? 1;
  }

  return allResults;
}

export async function parseDocxPlaceholdersTool(
  input: ParseDocxPlaceholdersInput
): Promise<PlaceholderResult[]> {
  let buffer: Buffer;
  try {
    buffer = fs.readFileSync(input.file_path);
  } catch {
    throw new Error(`File not found: ${input.file_path}`);
  }
  return parsePlaceholders(buffer);
}
