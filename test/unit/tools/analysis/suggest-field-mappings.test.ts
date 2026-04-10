import { describe, it, expect } from "vitest";
import { suggestFieldMappings } from "../../../../src/tools/analysis/suggest-field-mappings.js";

describe("suggestFieldMappings", () => {
  const sfFields = [
    { name: "Amount", label: "Amount", type: "currency" },
    { name: "CloseDate", label: "Close Date", type: "date" },
    {
      name: "BorrowerFullName__c",
      label: "Borrower Full Name",
      type: "string"
    },
    { name: "InterestRate__c", label: "Interest Rate", type: "percent" },
    { name: "PropertyAddress__c", label: "Property Address", type: "string" }
  ];

  it("matches merge fields to SF fields by name similarity", () => {
    const result = suggestFieldMappings(
      ["BorrowerFullName", "LoanAmount", "ClosingDate"],
      sfFields,
      []
    );

    expect(
      result.find((r) => r.mergeField === "BorrowerFullName")?.suggestedSfField
    ).toBe("BorrowerFullName__c");
  });

  it("uses existing mapping patterns to improve suggestions", () => {
    const existingMappings = [
      {
        webm__Webmerge_Field_Name__c: "LoanAmount",
        webm__Salesforce_Field_Name__c: "Amount"
      }
    ];

    const result = suggestFieldMappings(
      ["LoanAmount"],
      sfFields,
      existingMappings
    );

    expect(result[0].suggestedSfField).toBe("Amount");
    expect(result[0].confidence).toBe("exact_match");
  });

  it("flags merge fields with no good match", () => {
    const result = suggestFieldMappings(["SomeObscureField"], sfFields, []);

    expect(result[0].suggestedSfField).toBeNull();
    expect(result[0].confidence).toBe("no_match");
  });
});
