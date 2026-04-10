# API Contract Verifier

Probes live Formstack Documents API endpoints and Salesforce REST API to compare response shapes against what the MCP server code expects. Catches mismatches before they reach users.

## When to Use

- After modifying any tool that calls a Formstack or Salesforce API
- Before releasing a new version
- When Formstack or Salesforce announces API changes

## How It Works

1. Run `test/probe-api-shapes.mjs` to capture live response shapes from Formstack Documents API
2. Read each tool's source file to extract the expected response type
3. Compare: does the tool's type definition match what the API actually returns?
4. Report mismatches with specific file paths and line numbers

## Key Patterns to Check

### Formstack Documents API

| Endpoint | Expected Shape | Tool File |
|----------|---------------|-----------|
| GET /documents | `FormstackDocument[]` | src/tools/documents/list-documents.ts |
| GET /documents/:id | `FormstackDocument` | src/tools/documents/get-document.ts |
| GET /documents/:id/fields | `FormstackDocumentField[]` | src/tools/documents/get-document-fields.ts |
| GET /routes | `FormstackRoute[]` | src/tools/routes/list-routes.ts |
| GET /routes/:id | Route object with rules | src/tools/routes/get-route.ts |
| GET /routes/:id/fields | `FormstackDocumentField[]` | src/tools/routes/get-route-fields.ts |

### Salesforce REST API

| Endpoint | Expected Shape | Tool File |
|----------|---------------|-----------|
| GET /query (webm__Webmerge_Mapping__c) | `SoqlQueryResult` | src/tools/mappings/list-mappings.ts |
| GET /query (mapping detail) | `SoqlQueryResult` with child records | src/tools/mappings/get-mapping-detail.ts |
| GET /sobjects/:name/describe | `SfObjectDescribe` | src/tools/mappings/describe-sf-object.ts |

## What to Flag

- Response property names changed or missing
- Array structure changed (flat vs. nested)
- New required fields in POST/PUT bodies
- Authentication method changes
- Rate limiting behavior changes
