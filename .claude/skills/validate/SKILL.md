---
name: validate
description: Run live validation of all MCP tools against Formstack and Salesforce APIs
disable-model-invocation: true
---

# Live Validation

Run the MCP server live validation suite against Formstack Documents API and a Salesforce org.

## Usage

```
/validate [org-alias]
```

If no org alias is provided, defaults to `WPL-Prod`.

## Steps

1. Build the project: `npm run build`
2. Run unit tests: `npm test`
3. Run live validation: `node test/validate-live.mjs <org-alias>`
4. Report results including API response shape verification

## Important

- This only runs **read-only** tools against the APIs
- Write tools are tested via `confirm: false` preview mode only
- Requires `sf` CLI with an authenticated org
- Requires `FORMSTACK_DOCS_API_KEY` and `FORMSTACK_DOCS_API_SECRET` env vars
