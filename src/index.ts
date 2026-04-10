#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { SfAuthManager } from "./auth/sf-auth-manager.js";
import { FormstackAuthManager } from "./auth/formstack-auth-manager.js";
import { HttpClient } from "./util/http.js";

// Documents
import { listDocumentsTool, listDocumentsInputSchema } from "./tools/documents/list-documents.js";
import { getDocumentTool, getDocumentInputSchema } from "./tools/documents/get-document.js";
import {
  getDocumentFieldsTool,
  getDocumentFieldsInputSchema
} from "./tools/documents/get-document-fields.js";

// Routes
import { listRoutesTool, listRoutesInputSchema } from "./tools/routes/list-routes.js";
import { getRouteTool, getRouteInputSchema } from "./tools/routes/get-route.js";
import { getRouteFieldsTool, getRouteFieldsInputSchema } from "./tools/routes/get-route-fields.js";

// Mappings
import { listMappingsTool, listMappingsInputSchema } from "./tools/mappings/list-mappings.js";
import {
  getMappingDetailTool,
  getMappingDetailInputSchema
} from "./tools/mappings/get-mapping-detail.js";
import {
  describeSfObjectTool,
  describeSfObjectInputSchema
} from "./tools/mappings/describe-sf-object.js";

// Analysis
import {
  compareRouteFieldsTool,
  compareRouteFieldsInputSchema
} from "./tools/analysis/compare-route-fields.js";
import { detectFieldGaps, detectFieldGapsInputSchema } from "./tools/analysis/detect-field-gaps.js";
import {
  suggestFieldMappings,
  suggestFieldMappingsInputSchema
} from "./tools/analysis/suggest-field-mappings.js";
import {
  detectSfFieldGaps,
  detectSfFieldGapsInputSchema
} from "./tools/analysis/detect-sf-field-gaps.js";

// DOCX
import {
  parseDocxPlaceholdersTool,
  parseDocxPlaceholdersInputSchema
} from "./tools/docx/parse-docx-placeholders.js";
import {
  previewMergeSyntax,
  previewMergeSyntaxInputSchema
} from "./tools/docx/preview-merge-syntax.js";
import {
  generateProductionDocxTool,
  generateProductionDocxInputSchema
} from "./tools/docx/generate-production-docx.js";
import {
  listFormstackFormatsTool,
  listFormstackFormatsInputSchema
} from "./tools/docx/list-formstack-formats.js";

// Parse CLI args: --orgs ALLOW_ALL_ORGS | --orgs org1,org2
function parseAllowedOrgs(): Set<string> | "ALL" {
  const args = process.argv.slice(2);
  const orgsIdx = args.indexOf("--orgs");
  if (orgsIdx === -1 || orgsIdx + 1 >= args.length) {
    return new Set();
  }
  const value = args[orgsIdx + 1];
  if (value === "ALLOW_ALL_ORGS") return "ALL";
  return new Set(
    value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  );
}

const allowedOrgs = parseAllowedOrgs();

function validateOrg(targetOrg: string): void {
  if (allowedOrgs === "ALL") return;
  if (allowedOrgs.size === 0) {
    throw new Error("No orgs allowed. Start with --orgs ALLOW_ALL_ORGS or --orgs org1,org2");
  }
  if (!allowedOrgs.has(targetOrg)) {
    throw new Error(
      `Org "${targetOrg}" is not in the allowed list: ${[...allowedOrgs].join(", ")}`
    );
  }
}

const server = new McpServer({
  name: "sf-formstack-documents-mcp",
  version: "0.1.0"
});

const sfAuth = new SfAuthManager();
const fsAuth = FormstackAuthManager.fromEnv();
const http = new HttpClient();

if (!fsAuth) {
  console.error(
    "Warning: FORMSTACK_DOCS_API_KEY or FORMSTACK_DOCS_API_SECRET not set. Formstack tools will not be available."
  );
}

function toolResult(result: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }]
  };
}

function toolError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return {
    content: [{ type: "text" as const, text: JSON.stringify({ error: message }, null, 2) }],
    isError: true as const
  };
}

function safeTool(fn: (params: any) => Promise<unknown> | unknown) {
  return async (params: any) => {
    try {
      if (params.target_org) validateOrg(params.target_org);
      return toolResult(await fn(params));
    } catch (e) {
      // On SF 401, bust token cache and retry once
      if (
        params.target_org &&
        e instanceof Error &&
        (e.message.includes("INVALID_SESSION_ID") || e.message.includes("Session expired"))
      ) {
        sfAuth.clearOrg(params.target_org);
        try {
          return toolResult(await fn(params));
        } catch (retryError) {
          return toolError(retryError);
        }
      }
      return toolError(e);
    }
  };
}

function requireFsAuth(): FormstackAuthManager {
  if (!fsAuth) {
    throw new Error(
      "Formstack API credentials not configured. Set FORMSTACK_DOCS_API_KEY and FORMSTACK_DOCS_API_SECRET environment variables."
    );
  }
  return fsAuth;
}

// === Formstack Document Tools ===

server.tool(
  "list_documents",
  "List Formstack Documents templates",
  listDocumentsInputSchema.shape,
  safeTool((p) => listDocumentsTool(p, requireFsAuth(), http))
);

server.tool(
  "get_document",
  "Get Formstack document details",
  getDocumentInputSchema.shape,
  safeTool((p) => getDocumentTool(p, requireFsAuth(), http))
);

server.tool(
  "get_document_fields",
  "Get merge fields defined in a Formstack template",
  getDocumentFieldsInputSchema.shape,
  safeTool((p) => getDocumentFieldsTool(p, requireFsAuth(), http))
);

// === Formstack Route Tools ===

server.tool(
  "list_routes",
  "List all Formstack data routes",
  listRoutesInputSchema.shape,
  safeTool((p) => listRoutesTool(p, requireFsAuth(), http))
);

server.tool(
  "get_route",
  "Get Formstack route details including rules",
  getRouteInputSchema.shape,
  safeTool((p) => getRouteTool(p, requireFsAuth(), http))
);

server.tool(
  "get_route_fields",
  "Get merge fields for a Formstack data route",
  getRouteFieldsInputSchema.shape,
  safeTool((p) => getRouteFieldsTool(p, requireFsAuth(), http))
);

// === Salesforce Mapping Tools ===

server.tool(
  "list_mappings",
  "List Formstack webm__Webmerge_Mapping__c records in Salesforce",
  listMappingsInputSchema.shape,
  safeTool((p) => listMappingsTool(p, sfAuth, http))
);

server.tool(
  "get_mapping_detail",
  "Get a mapping with all child field mapping records",
  getMappingDetailInputSchema.shape,
  safeTool((p) => getMappingDetailTool(p, sfAuth, http))
);

server.tool(
  "describe_sf_object",
  "List fields on a Salesforce object",
  describeSfObjectInputSchema.shape,
  safeTool((p) => describeSfObjectTool(p, sfAuth, http))
);

// === Analysis Tools ===

server.tool(
  "compare_route_fields",
  "Compare merge fields across all templates in a route",
  compareRouteFieldsInputSchema.shape,
  safeTool((p) => compareRouteFieldsTool(p, requireFsAuth(), http))
);

server.tool(
  "detect_field_gaps",
  "Find merge fields with no SF field mapping",
  detectFieldGapsInputSchema.shape,
  safeTool((p) => detectFieldGaps(p.merge_fields, p.mapped_fields))
);

server.tool(
  "suggest_field_mappings",
  "Suggest SF field matches for unmapped merge fields",
  suggestFieldMappingsInputSchema.shape,
  safeTool((p) => suggestFieldMappings(p.merge_fields, p.sf_fields, p.existing_mappings ?? []))
);

server.tool(
  "detect_sf_field_gaps",
  "Check if suggested SF fields exist on the object",
  detectSfFieldGapsInputSchema.shape,
  safeTool((p) => detectSfFieldGaps(p.suggestions, p.existing_sf_field_names, p.format_hints))
);

// === DOCX Processing Tools ===

server.tool(
  "parse_docx_placeholders",
  "Extract <<placeholder>> markers from a DOCX file with context",
  parseDocxPlaceholdersInputSchema.shape,
  safeTool((p) => parseDocxPlaceholdersTool(p))
);

server.tool(
  "preview_merge_syntax",
  "Show placeholder-to-merge-field replacement preview",
  previewMergeSyntaxInputSchema.shape,
  safeTool((p) => previewMergeSyntax(p.replacements))
);

server.tool(
  "generate_production_docx",
  "Replace placeholders with merge syntax and write production DOCX",
  generateProductionDocxInputSchema.shape,
  safeTool((p) => generateProductionDocxTool(p))
);

server.tool(
  "list_formstack_formats",
  "Return curated Formstack Documents format reference",
  listFormstackFormatsInputSchema.shape,
  safeTool((p) => listFormstackFormatsTool(p))
);

// === Start Server ===

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
