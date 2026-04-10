import { describe, it, expect } from "vitest";
import { detectSfFieldGaps } from "../../../../src/tools/analysis/detect-sf-field-gaps.js";

describe("detectSfFieldGaps", () => {
  it("identifies SF fields that need to be created", () => {
    const suggestions = [
      {
        mergeField: "BorrowerName",
        suggestedSfField: "BorrowerFullName__c",
        suggestedSfType: "string",
        confidence: "name_match" as const,
        suggestedSfLabel: "Borrower Full Name"
      },
      {
        mergeField: "NewField",
        suggestedSfField: null,
        suggestedSfType: null,
        confidence: "no_match" as const,
        suggestedSfLabel: null
      }
    ];
    const existingSfFieldNames = ["BorrowerFullName__c", "Amount", "CloseDate"];

    const result = detectSfFieldGaps(suggestions, existingSfFieldNames);

    expect(result.exists).toHaveLength(1);
    expect(result.exists[0].mergeField).toBe("BorrowerName");
    expect(result.needsCreation).toHaveLength(1);
    expect(result.needsCreation[0].mergeField).toBe("NewField");
  });

  it("suggests field type based on format hint", () => {
    const suggestions = [
      {
        mergeField: "NewDate",
        suggestedSfField: null,
        suggestedSfType: null,
        confidence: "no_match" as const,
        suggestedSfLabel: null
      }
    ];

    const result = detectSfFieldGaps(
      suggestions,
      [],
      [{ mergeField: "NewDate", formatHint: "date" }]
    );

    expect(result.needsCreation[0].suggestedSfFieldType).toBe("Date");
  });
});
