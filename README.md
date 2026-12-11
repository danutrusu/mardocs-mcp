# mardocs MCP

Generate PDFs in Claude Code, Cursor, Windsurf and other stdio MCP clients. Markdown or HTML in, temporary PDF download link out.

Get a free API key at [mardocs.co/dashboard#keys](https://mardocs.co/dashboard#keys). Free includes 50 successful PDFs/month, no card. Node.js 22+ required.

## Connect

Add to your client's MCP configuration:

```json
{
  "mcpServers": {
    "mardocs": {
      "command": "npx",
      "args": ["-y", "mardocs-mcp"],
      "env": { "MARDOCS_API_KEY": "YOUR_API_KEY" }
    }
  }
}
```

Claude Desktop: `claude_desktop_config.json`. Cursor: `.cursor/mcp.json`. Windsurf: `~/.codeium/windsurf/mcp_config.json`.

Claude Code (export `MARDOCS_API_KEY` first so the secret is not in shell history):

```sh
claude mcp add mardocs --env MARDOCS_API_KEY="$MARDOCS_API_KEY" -- npx -y mardocs-mcp
```

Ask: “Use mardocs to turn this report into a PDF with a cover and table of contents.”

To install directly from the public source before the npm release, replace the args with `["-y", "github:danutrusu/mardocs-mcp"]`. This runs the same stdio server.

## Tool: render_pdf

Pass exactly one of `markdown` or `html`. Supports all 8 themes, 6 font families, brand name/logo/color/footer, page size/orientation, language, cover, table of contents and layout telemetry. Charts and Mermaid go in Markdown fenced blocks. The API sanitizes HTML and fetches supported HTTPS raster images safely; it does not browse URLs or execute JavaScript.

```json
{
  "markdown": "# Client report\n\n## Summary\nRevenue grew 18%.",
  "theme": "executive",
  "cover": { "title": "Client report", "author": "Northstar Studio" },
  "toc": true,
  "layout": true,
  "brand": { "name": "Northstar Studio", "primary_color": "#24483e" }
}
```

Returns the API's `url`, `expires_at`, `bytes`, `page_count`, `warnings` and optional `layout`. Links expire in 24 hours; save the PDF before then. Content is sent to mardocs over HTTPS. Keys stay in the local server environment. Generation uses plan credits and is never automatically retried. After a timeout, check request activity before retrying.

API errors retain HTTP status and `retry_after`; no key is included in error output. Missing keys return a setup instruction. No filesystem writes, arbitrary endpoints or remote resources are exposed by this server.

## Development

```sh
npm ci
npm test
npm pack --dry-run
```

The input schema is generated from the mardocs API schema and committed in `src/render-schema.json`. [API reference](https://mardocs.co/docs) · [Agent instructions](https://mardocs.co/agents.md) · [Pricing](https://mardocs.co/#pricing)
