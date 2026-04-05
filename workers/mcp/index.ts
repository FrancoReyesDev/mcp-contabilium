import { McpAgent } from "agents/mcp"
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { createApiClient } from "./client/index.js"
import { registerAllTools } from "./tools/index.js"
import { createPaginationStore } from "./tools/pagination-store.js"
import { runWithCredentialGuard } from "./credential-guard.js"
import { BASE_URLS, RATE_LIMITS } from "./types/index.js"
import type { ApiClient, Country } from "./types/index.js"

export type ContabiliumMCPProps = {
	userId: string
	clientId: string
	clientSecret: string
	country: Country
}

const USAGE_GUIDE = `# Contabilium MCP — Usage Guide

## Pagination
- Search endpoints return paginated results. Use \`pageSize\` to control how many items per page.
- Comprobantes (vouchers) are large objects — use pageSize 5-10 to avoid exceeding response limits.
- Products and clients are smaller — pageSize 10-25 works well.
- After any paginated search, use \`siguiente_pagina\` to get the next page without repeating filters.

## Rate Limits
- Argentina: 25 requests per 10 seconds
- Chile/Uruguay: 15 requests per 10 seconds
- The server throttles automatically — if you hit the limit, the request waits (up to 30s) instead of failing.

## Tool Categories
- **Read-only tools**: get_*, buscar_*, siguiente_pagina — safe to call anytime
- **Write tools**: crear_*, actualizar_*, modificar_*, movimiento_* — modify data, use with care
- **Destructive tools**: eliminar_*, cancelar_* — cannot be undone

## Complex Operations (JSON body)
- crear_comprobante, emitir_factura_cobrada, cobrar_comprobante, crear_orden_venta, enviar_venta_ecommerce accept a \`json\` string parameter with the full request body.
- Use get_comprobante or get_orden_venta first to see the data structure before creating new ones.
`

export class ContabiliumMCP extends McpAgent<Env, never, ContabiliumMCPProps> {
	server = new McpServer({ name: "contabilium", version: "1.0.0" })

	async init() {
		const props = this.props
		if (!props) throw new Error("ContabiliumMCP requires props (userId, clientId, clientSecret, country)")

		const rawClient = createApiClient({
			clientId: props.clientId,
			clientSecret: props.clientSecret,
			country: props.country,
			baseUrl: BASE_URLS[props.country],
		})

		const guardCtx = {
			userId: props.userId,
			db: this.env.DB,
			dashboardUrl: "/dashboard/credentials",
		}

		const client: ApiClient = {
			get: (path, params) => runWithCredentialGuard(guardCtx, () => rawClient.get(path, params)),
			post: (path, body, params) => runWithCredentialGuard(guardCtx, () => rawClient.post(path, body, params)),
			put: (path, body, params) => runWithCredentialGuard(guardCtx, () => rawClient.put(path, body, params)),
			del: (path, params) => runWithCredentialGuard(guardCtx, () => rawClient.del(path, params)),
		}

		const store = createPaginationStore()

		const { tokens, windowMs } = RATE_LIMITS[props.country]
		this.server.resource(
			"usage-guide",
			"contabilium://usage-guide",
			{
				description: "Usage guide for the Contabilium MCP server — pagination, rate limits, tool categories",
				mimeType: "text/markdown",
			},
			async () => ({
				contents: [{
					uri: "contabilium://usage-guide",
					mimeType: "text/markdown",
					text: USAGE_GUIDE + `\n## Current Config\n- Country: ${props.country}\n- Rate limit: ${tokens} req / ${windowMs / 1000}s\n`,
				}],
			}),
		)

		registerAllTools(this.server, client, store)
	}
}
