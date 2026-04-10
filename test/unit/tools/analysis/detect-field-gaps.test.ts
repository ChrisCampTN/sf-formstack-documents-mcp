import { describe, it, expect } from "vitest";
import { detectFieldGaps } from "../../../../src/tools/analysis/detect-field-gaps.js";

describe("detectFieldGaps", () => {
  it("finds merge fields with no SF mapping", () => {
    const mergeFields = [
      "BorrowerName",
      "LoanAmount",
      "ClosingDate",
      "NewField"
    ];
    const mappedFields = ["BorrowerName", "LoanAmount"];

    const result = detectFieldGaps(mergeFields, mappedFields);

    expect(result.unmapped).toEqual(["ClosingDate", "NewField"]);
    expect(result.mapped).toEqual(["BorrowerName", "LoanAmount"]);
    expect(result.total).toBe(4);
    expect(result.mappedCount).toBe(2);
    expect(result.unmappedCount).toBe(2);
  });

  it("returns empty unmapped when all fields are mapped", () => {
    const mergeFields = ["A", "B"];
    const mappedFields = ["A", "B"];

    const result = detectFieldGaps(mergeFields, mappedFields);
    expect(result.unmapped).toEqual([]);
  });
});
