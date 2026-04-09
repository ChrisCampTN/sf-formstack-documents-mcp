#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

function parseAllowedOrgs(): "ALL" | Set<string> {
  const orgsIndex = process.argv.indexOf("--orgs");
  if (orgsIndex === -1 || orgsIndex + 1 >= process.argv.length) {
    return new Set();
  }
  const value = process.argv[orgsIndex + 1];
  if (value === "ALLOW_ALL_ORGS") return "ALL";
  return new Set(value.split(",").map((s) => s.trim()));
}

const allowedOrgs = parseAllowedOrgs();

const server = new McpServer({
  name: "sf-formstack-documents-mcp",
  version: "0.1.0",
});

// TODO: Tool registration will be added during implementation

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
