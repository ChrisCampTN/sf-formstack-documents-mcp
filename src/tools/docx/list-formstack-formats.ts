import { z } from "zod";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const formstackFormats = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "../../data/formstack-formats.json"), "utf-8")
);

export const listFormstackFormatsInputSchema = z.object({
  category: z
    .string()
    .optional()
    .describe(
      "Filter by category name (Dates, Currency, Numbers, Text Transforms)"
    )
});

export type ListFormstackFormatsInput = z.infer<
  typeof listFormstackFormatsInputSchema
>;

export function listFormstackFormatsTool(input?: ListFormstackFormatsInput) {
  if (input?.category) {
    const filtered = formstackFormats.categories.filter(
      (c: { name: string }) =>
        c.name.toLowerCase() === input.category!.toLowerCase()
    );
    return { ...formstackFormats, categories: filtered };
  }
  return formstackFormats;
}
