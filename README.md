# mardocs MCP

Generate PDFs in Claude Code, Cursor, Windsurf and other stdio MCP clients. Markdown or HTML in, temporary PDF download link out.

Get a free API key at [mardocs.co/dashboard#keys](https://mardocs.co/dashboard#keys). Free includes 50 successful PDFs/month, no card.

## Hosted MCP (recommended)

Connect directly to **https://mardocs.co/mcp** using MCP Streamable HTTP. No local installation is required.

```json
{
  "mcpServers": {
    "mardocs": {
      "url": "https://mardocs.co/mcp",
      "headers": { "Authorization": "Bearer YOUR_API_KEY" }
    }
  }
}
```

Claude Code (set `MARDOCS_API_KEY` in your environment first):

```sh
claude mcp add --transport http mardocs https://mardocs.co/mcp --header "Authorization: Bearer $MARDOCS_API_KEY"
```

The hosted server uses your existing mardocs API key, account limits and credits. [Setup guide](https://mardocs.co/integrations/mcp).

## Local stdio server (optional)

For clients that launch tools locally, use this repository's stdio server. Node.js 22+ is required for this option.

```json
{
  "mcpServers": {
    "mardocs": {
      "command": "npx",
      "args": ["-y", "github:danutrusu/mardocs-mcp"],
      "env": { "MARDOCS_API_KEY": "YOUR_API_KEY" }
    }
  }
}
```

The command installs from this public repository. npm publication is separate; the hosted URL above works without npm or Node.js on your computer.

Ask: “Use mardocs to turn this report into a PDF with a cover and table of contents.”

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
