import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"
import type { ApiClient } from "../types/index.js"
import { jsonResponse } from "./helpers.js"

export const registerOrdenesCompraTools = (server: McpServer, client: ApiClient) => {
	server.registerTool("buscar_ordenes_compra", {
		description: "Search purchase orders by date range. Optionally filter by text or status. Returns { Items: [...] } with order summaries.",
		inputSchema: {
			FechaDesde: z.string().describe("Start date (YYYY-MM-DD)"),
			FechaHasta: z.string().describe("End date (YYYY-MM-DD)"),
			Filtro: z.string().optional().describe("Text filter"),
			Estado: z.string().optional().describe("Status filter"),
		},
		annotations: { readOnlyHint: true },
	}, async ({ FechaDesde, FechaHasta, Filtro, Estado }) => {
		const params: Record<string, string> = { FechaDesde, FechaHasta }
		if (Filtro) params.Filtro = Filtro
		if (Estado) params.Estado = Estado
		const data = await client.get("/api/compras/ordenes/search", params)
		return jsonResponse(data)
	})

	server.registerTool("get_orden_compra", {
		description: "Get a purchase order by ID. Returns full details including items, supplier, totals.",
		inputSchema: { Id: z.number().describe("Purchase order ID") },
		annotations: { readOnlyHint: true },
	}, async ({ Id }) => {
		const data = await client.get("/api/compras/ordenes/get", { Id: String(Id) })
		return jsonResponse(data)
	})
}
