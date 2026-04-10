import { describe, it, expect } from "vitest";
import {
  parsePlaceholders,
  type PlaceholderResult
} from "../../../../src/tools/docx/parse-docx-placeholders.js";
import PizZip from "pizzip";

function createTestDocx(
  bodyXml: string,
  headerXml?: string,
  footerXml?: string
): Buffer {
  const zip = new PizZip();

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  ${headerXml ? '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>' : ""}
  ${footerXml ? '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>' : ""}
</Types>`
  );

  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  let rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`;
  if (headerXml)
    rels += `<Relationship Id="rId10" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>`;
  if (footerXml)
    rels += `<Relationship Id="rId11" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>`;
  rels += `</Relationships>`;
  zip.file("word/_rels/document.xml.rels", rels);

  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${bodyXml}</w:body>
</w:document>`
  );

  if (headerXml) {
    zip.file(
      "word/header1.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${headerXml}</w:hdr>`
    );
  }

  if (footerXml) {
    zip.file(
      "word/footer1.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${footerXml}</w:ftr>`
    );
  }

  return zip.generate({ type: "nodebuffer" });
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function p(text: string): string {
  return `<w:p><w:r><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
}

describe("parsePlaceholders", () => {
  it("extracts placeholders from body text", () => {
    const docx = createTestDocx(
      p("The borrower, <<John A. Smith>>, agrees to pay <<$150,000.00>>.")
    );
    const result = parsePlaceholders(docx);

    expect(result).toHaveLength(2);
    expect(result[0].placeholder).toBe("John A. Smith");
    expect(result[0].location).toBe("body");
    expect(result[1].placeholder).toBe("$150,000.00");
  });

  it("extracts placeholders from headers and footers", () => {
    const docx = createTestDocx(
      p("Body text"),
      p("Header: <<Company Name>>"),
      p("Footer: Page <<1>> of <<10>>")
    );
    const result = parsePlaceholders(docx);

    const headerPlaceholders = result.filter((r) => r.location === "header");
    const footerPlaceholders = result.filter((r) => r.location === "footer");

    expect(headerPlaceholders).toHaveLength(1);
    expect(headerPlaceholders[0].placeholder).toBe("Company Name");
    expect(footerPlaceholders).toHaveLength(2);
  });

  it("detects format hints from placeholder content", () => {
    const docx = createTestDocx(
      p("Date: <<April 9, 2026>>. Amount: <<$150,000.00>>. Rate: <<6.50%>>.")
    );
    const result = parsePlaceholders(docx);

    const date = result.find((r) => r.placeholder === "April 9, 2026");
    const currency = result.find((r) => r.placeholder === "$150,000.00");
    const percent = result.find((r) => r.placeholder === "6.50%");

    expect(date?.formatHint).toBe("date");
    expect(currency?.formatHint).toBe("currency");
    expect(percent?.formatHint).toBe("percent");
  });

  it("captures surrounding text context", () => {
    const docx = createTestDocx(
      p(
        "The undersigned borrower, <<John A. Smith>>, hereby certifies that all statements are true."
      )
    );
    const result = parsePlaceholders(docx);

    expect(result[0].surroundingText).toContain("undersigned borrower");
    expect(result[0].surroundingText).toContain("hereby certifies");
  });

  it("counts total occurrences of same placeholder", () => {
    const docx = createTestDocx(
      p("Borrower: <<John A. Smith>>") + p("Signed by: <<John A. Smith>>")
    );
    const result = parsePlaceholders(docx);

    expect(result).toHaveLength(2);
    expect(result[0].totalOccurrences).toBe(2);
    expect(result[1].totalOccurrences).toBe(2);
  });

  it("detects table context", () => {
    const tableXml = `<w:tbl><w:tr><w:tc>${p("Loan Amount")}</w:tc><w:tc>${p("<<$150,000.00>>")}</w:tc></w:tr></w:tbl>`;
    const docx = createTestDocx(tableXml);
    const result = parsePlaceholders(docx);

    expect(result[0].contextType).toBe("table_fixed");
  });

  it("detects each:repeating table markers", () => {
    const tableXml = `<w:tbl>
      <w:tr><w:tc>${p("<<each:Draw Requests>>")}</w:tc></w:tr>
      <w:tr><w:tc>${p("<<$25,000.00>>")}</w:tc></w:tr>
      <w:tr><w:tc>${p("<<endeach>>")}</w:tc></w:tr>
    </w:tbl>`;
    const docx = createTestDocx(tableXml);
    const result = parsePlaceholders(docx);

    const eachMarker = result.find(
      (r) => r.placeholder === "each:Draw Requests"
    );
    const innerField = result.find((r) => r.placeholder === "$25,000.00");

    expect(eachMarker?.contextType).toBe("table_repeating");
    expect(innerField?.contextType).toBe("table_repeating");
  });
});
