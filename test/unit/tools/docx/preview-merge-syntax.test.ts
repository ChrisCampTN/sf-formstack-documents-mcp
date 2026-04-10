import { describe, it, expect } from "vitest";
import { previewMergeSyntax } from "../../../../src/tools/docx/preview-merge-syntax.js";

describe("previewMergeSyntax", () => {
  it("shows placeholder to merge field mapping", () => {
    const result = previewMergeSyntax([
      {
        placeholder: "April 9, 2026",
        mergeFieldName: "ClosingDate",
        format: 'date:"m/d/Y"'
      },
      {
        placeholder: "$150,000.00",
        mergeFieldName: "LoanAmount",
        format: 'number_format:2:".":","'
      },
      { placeholder: "John A. Smith", mergeFieldName: "BorrowerFullName" }
    ]);

    expect(result).toHaveLength(3);
    expect(result[0].original).toBe("<<April 9, 2026>>");
    expect(result[0].replacement).toBe('{$ClosingDate|date:"m/d/Y"}');
    expect(result[1].replacement).toBe(
      '{$LoanAmount|number_format:2:".":","}'
    );
    expect(result[2].replacement).toBe("{$BorrowerFullName}");
  });
});
