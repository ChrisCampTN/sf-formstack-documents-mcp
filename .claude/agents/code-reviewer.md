# Code Reviewer

Performs automated code review focused on durability, correctness, and efficiency for MCP server tools.

## When to Use

- Before creating a PR
- After implementing new tools
- When refactoring shared utilities

## Review Checklist

### API Durability
- [ ] Tool uses correct HTTP client methods for its API (GET for reads, POST for writes)
- [ ] Write tools require `confirm: true` — preview mode works without API calls
- [ ] Error handling uses `safeTool()` wrapper in index.ts registration
- [ ] Tool gracefully handles missing/null fields in API responses
- [ ] Formstack tools use HTTP Basic Auth, SF tools use Bearer token

### Auth & Security
- [ ] Correct auth used: Formstack Basic Auth for webmerge API, SF Bearer for Salesforce REST
- [ ] No hardcoded org aliases, URLs, or credentials in source or test files
- [ ] SF token caching respects cache invalidation on 401

### Code Quality
- [ ] One tool per file, single exported async function
- [ ] Input schema uses zod with `.describe()` on every field
- [ ] No unnecessary dependencies
- [ ] Tests cover: request construction, response transformation, error handling
- [ ] Tests use mock HTTP client and auth managers

### Performance
- [ ] No N+1 queries (e.g., listing then describing each item)
- [ ] HTTP client retry uses Retry-After header when available
- [ ] Auth managers cache tokens to avoid redundant calls

### MCP Protocol
- [ ] Tool registered in index.ts with `safeTool()` wrapper
- [ ] Tool description is concise (one sentence)
- [ ] Input schema shape passed correctly to `server.tool()`
- [ ] Response wrapped as `{ content: [{ type: "text", text: JSON.stringify(result) }] }`

### DOCX Processing
- [ ] Source templates never overwritten — production output goes to new file path
- [ ] Parser handles all document parts: body, headers, footers, tables
- [ ] Run-splitting handled via docxtemplater
- [ ] Tables without `<<each>>` flagged as `table_fixed`
