import { describe, it, expect } from "vitest";
import { listFormstackFormatsTool } from "../../../../src/tools/docx/list-formstack-formats.js";

describe("listFormstackFormatsTool", () => {
  it("returns format categories", () => {
    const result = listFormstackFormatsTool();

    expect(result.categories).toBeDefined();
    expect(result.categories.length).toBeGreaterThan(0);
    const dateCategory = result.categories.find(
      (c: any) => c.name === "Dates"
    );
    expect(dateCategory).toBeDefined();
    expect(dateCategory!.formats.length).toBeGreaterThan(0);
  });

  it("includes currency formats", () => {
    const result = listFormstackFormatsTool();
    const currencyCategory = result.categories.find(
      (c: any) => c.name === "Currency"
    );
    expect(currencyCategory).toBeDefined();
    expect(
      currencyCategory!.formats.some((f: any) =>
        f.syntax.includes("number_format")
      )
    ).toBe(true);
  });
});
