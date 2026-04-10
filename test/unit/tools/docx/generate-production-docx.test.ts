import { describe, it, expect } from "vitest";
import { generateProductionDocx } from "../../../../src/tools/docx/generate-production-docx.js";
import PizZip from "pizzip";

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function createTestDocx(bodyText: string): Buffer {
  const zip = new PizZip();
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
  );
  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );
  zip.file(
    "word/_rels/document.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`
  );
  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:p><w:r><w:t>${escapeXml(bodyText)}</w:t></w:r></w:p></w:body>
</w:document>`
  );
  return zip.generate({ type: "nodebuffer" });
}

describe("generateProductionDocx", () => {
  it("replaces placeholders with merge syntax", () => {
    const source = createTestDocx(
      "Borrower: <<John A. Smith>>. Amount: <<$150,000.00>>."
    );

    const result = generateProductionDocx(source, [
      { placeholder: "John A. Smith", mergeFieldName: "BorrowerFullName" },
      {
        placeholder: "$150,000.00",
        mergeFieldName: "LoanAmount",
        format: 'number_format:2:".":","'
      }
    ]);

    const outputZip = new PizZip(result.buffer);
    const outputXml = outputZip.file("word/document.xml")!.asText();

    expect(outputXml).toContain("{$BorrowerFullName}");
    expect(outputXml).toContain("{$LoanAmount|number_format:2");
    expect(outputXml).not.toContain("<<John A. Smith>>");
    expect(outputXml).not.toContain("<<$150,000.00>>");
    expect(result.replacementCount).toBe(2);
  });

  it("handles each/endeach markers", () => {
    const source = createTestDocx(
      "<<each:Draw Requests>> <<$25,000.00>> <<endeach>>"
    );

    const result = generateProductionDocx(source, [
      {
        placeholder: "each:Draw Requests",
        mergeFieldName: "each Draw_Requests"
      },
      {
        placeholder: "$25,000.00",
        mergeFieldName: "Amount",
        format: 'number_format:2:".":","'
      },
      { placeholder: "endeach", mergeFieldName: "endeach" }
    ]);

    const outputZip = new PizZip(result.buffer);
    const outputXml = outputZip.file("word/document.xml")!.asText();

    expect(outputXml).toContain("{$each Draw_Requests}");
    expect(outputXml).toContain("{$endeach}");
  });
});
