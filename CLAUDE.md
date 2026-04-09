# CLAUDE.md

## Project

`@chriscamp/sf-formstack-documents-mcp` — A Node.js MCP server bridging Formstack Documents and Salesforce. Automates template onboarding, merge field configuration, data route management, and SF field mapping through 25 tools spanning both APIs.

## Design Spec & Implementation Plan

Design spec and implementation plan live in the **WPL-Salesforce** repo (private, internal docs):
- **Design:** `WPL-Salesforce/docs/design/2026-04-09-sf-formstack-documents-mcp-design.md`
- **Implementation plan:** `WPL-Salesforce/docs/design/` (created during planning phase)

These are the authoritative sources for architecture decisions, tool inventory, workflows, and phased delivery plan.

## Architecture

- **Runtime:** Node.js 18+, TypeScript, ESM
- **MCP framework:** `@modelcontextprotocol/sdk` with `StdioServerTransport`
- **Validation:** `zod` for tool input schemas
- **DOCX processing:** `pizzip` + `docxtemplater` for placeholder parsing and merge syntax generation
- **HTTP:** Node built-in `fetch` (no axios/node-fetch)
- **SF Auth:** `sf org display` via child process for org tokens — reuses existing SF CLI sessions
- **Formstack Auth:** HTTP Basic via `FORMSTACK_DOCS_API_KEY` and `FORMSTACK_DOCS_API_SECRET` env vars
- **Pattern:** Follows `sf-data-cloud-mcp` architecture

## Code Conventions

- Each tool in its own file under `src/tools/{category}/`
- Tool categories: `documents/`, `routes/`, `mappings/`, `analysis/`, `docx/`
- All write tools require `confirm: true` parameter — if omitted, return a preview without executing
- Tool files export a single async function that takes validated input + auth + http client and returns structured output
- HTTP client (`src/util/http.ts`) handles retry (3 attempts, exponential backoff) and rate limiting
- Error translator (`src/util/errors.ts`) provides the `safeTool()` wrapper for uniform error handling
- Tool registration in `src/index.ts` uses `server.tool()` from `@modelcontextprotocol/sdk`
- Use `z.object({})` schemas from zod for tool input validation
- Return MCP content as `{ content: [{ type: "text", text: JSON.stringify(result, null, 2) }] }`
- Format reference data lives in `src/data/formstack-formats.json`

## Dual-API Auth

This server talks to two APIs:

1. **Formstack Documents API** (`https://www.webmerge.me/api`) — HTTP Basic Auth with API key/secret from env vars
2. **Salesforce REST API** — Bearer token from `sf org display --target-org <alias> --json`

Every SF tool takes `target_org` as a required parameter. Org access controlled by `--orgs` CLI arg.

## DOCX Processing

- Source templates use `<<example output>>` placeholder convention (not merge variable names)
- Parser extracts from all document parts: body, headers, footers, text boxes, table cells
- Context-aware: captures surrounding text, section headings, and table context for each placeholder
- Handles Word's XML run-splitting via `docxtemplater`
- Tables without `<<each>>` markers flagged as `table_fixed` — conversation determines fixed vs. repeating
- Production DOCX written to new file path — never overwrites source template

## Testing

- **Framework:** Vitest
- **All tests are mock-based** — no live API calls during automated testing
- Every tool gets a test file in `test/unit/`
- DOCX processing tools get tests with sample DOCX fixtures in `test/fixtures/`
- Run tests with `npm test` — all must pass before committing

## Key Commands

```bash
npm run build          # TypeScript compilation
npm run test           # Run all unit tests
npm run test:watch     # Watch mode
npm run dev            # Watch mode TypeScript compilation
npm run lint           # Type check without emit
```

## Build Rules

- Write the test first, then the implementation (TDD)
- Each tool test must cover: request construction, response transformation, error handling
- Do not add runtime dependencies beyond those in package.json without discussion
- Use Node 18+ built-in fetch — no axios, no node-fetch
- Keep tool files small and focused — one tool per file
- Commit after each task or logical group of tools completes with passing tests
- Do not skip tests or mark them as todo/skip

## Phased Delivery

- **Phase 1:** Read-only discovery + DOCX processing (no risk, build immediately)
- **Phase 2:** Formstack API write tools (low risk)
- **Phase 3:** Salesforce write tools (requires managed package validation in sandbox first)
- **Phase 4:** Test merge comparison with source template fixture

## Related Projects

- **WPL-Salesforce** — The Salesforce org this server primarily serves. Design spec originated there.
- **sf-data-cloud-mcp** — Sibling MCP server for Salesforce Data Cloud. This project follows its architecture patterns.
