# sf-formstack-documents-mcp

MCP server bridging Formstack Documents and Salesforce — automates template onboarding, merge field configuration, data route management, and SF field mapping.

## Prerequisites

- Node.js 18+
- [Salesforce CLI](https://developer.salesforce.com/tools/salesforcecli) with an authenticated org (`sf org login web`)
- Formstack Documents account with API key and secret

## Quick Start

```bash
npx -y @chriscamp/sf-formstack-documents-mcp@latest --orgs ALLOW_ALL_ORGS
```

## Configuration

### Claude Code

Add to your Claude Code MCP settings:

```json
{
  "mcpServers": {
    "sf-formstack-documents": {
      "command": "npx",
      "args": [
        "-y",
        "@chriscamp/sf-formstack-documents-mcp@latest",
        "--orgs",
        "ALLOW_ALL_ORGS"
      ],
      "env": {
        "FORMSTACK_DOCS_API_KEY": "your-api-key",
        "FORMSTACK_DOCS_API_SECRET": "your-api-secret"
      }
    }
  }
}
```

### Claude Desktop

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "sf-formstack-documents": {
      "command": "npx",
      "args": [
        "-y",
        "@chriscamp/sf-formstack-documents-mcp@latest",
        "--orgs",
        "ALLOW_ALL_ORGS"
      ],
      "env": {
        "FORMSTACK_DOCS_API_KEY": "your-api-key",
        "FORMSTACK_DOCS_API_SECRET": "your-api-secret"
      }
    }
  }
}
```

### Org Allowlist

Restrict which Salesforce orgs the server can access:

```bash
# Allow all orgs
--orgs ALLOW_ALL_ORGS

# Allow specific orgs only
--orgs WPL-Prod,WPL-DevOps
```

## Tools (25 total)

### Discovery (read-only)

| Tool | Description |
|---|---|
| `list_documents` | List Formstack templates |
| `get_document` | Get document details |
| `get_document_fields` | Get merge fields for a template |
| `list_routes` | List data routes |
| `get_route` | Get route details with rules |
| `get_route_fields` | Get merge fields for a route |
| `list_mappings` | List SF mapping records |
| `get_mapping_detail` | Get mapping with field mappings |
| `describe_sf_object` | List SF object fields |

### Analysis (cross-system)

| Tool | Description |
|---|---|
| `compare_route_fields` | Compare merge fields across route templates |
| `detect_field_gaps` | Find unmapped merge fields |
| `suggest_field_mappings` | Suggest SF field matches |
| `detect_sf_field_gaps` | Flag SF fields that need creation |

### DOCX Processing

| Tool | Description |
|---|---|
| `parse_docx_placeholders` | Extract `<<placeholder>>` markers with context |
| `preview_merge_syntax` | Preview placeholder-to-merge-field replacements |
| `generate_production_docx` | Build production DOCX with Formstack merge syntax |
| `list_formstack_formats` | Format reference (dates, currency, text) |

### Write (require `confirm: true`)

| Tool | Description |
|---|---|
| `create_document` | Upload DOCX to Formstack |
| `copy_document` | Copy existing template |
| `update_document` | Update template settings |
| `create_route` | Create data route with rules |
| `update_route` | Update route rules |
| `create_delivery` | Add delivery method |
| `create_sf_mapping` | Create SF mapping record |
| `create_sf_field_mappings` | Bulk-create SF field mappings |
| `update_sf_field_mapping` | Update a field mapping |

### Utility

| Tool | Description |
|---|---|
| `trigger_test_merge` | Test merge with sample data |

## Development

```bash
npm install
npm run build          # Compile TypeScript
npm run test           # Run tests
npm run dev            # Watch mode compilation
```

## License

MIT
