import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"
import type { ApiClient } from "../types/index.js"
import { jsonResponse } from "./helpers.js"

export const registerListasPrecioTools = (server: McpServer, client: ApiClient) => {
	server.registerTool("buscar_listas_precio", {
		description: "List all price lists configured in the account.",
		annotations: { readOnlyHint: true },
	}, async () => {
		const data = await client.get("/api/listasDePrecio/search")
		return jsonResponse(data)
	})

	server.registerTool("get_lista_precio", {
		description: "Get a price list by ID. Returns all products with their prices in this list. Supports pagination.",
		inputSchema: {
			id: z.number().describe("Price list ID"),
			page: z.number().optional().describe("Page number"),
			pageSize: z.number().optional().describe("Results per page"),
		},
		annotations: { readOnlyHint: true },
	}, async ({ id, page, pageSize }) => {
		const params: Record<string, string> = { id: String(id) }
		if (page) params.page = String(page)
		if (pageSize) params.pageSize = String(pageSize)
		const data = await client.get("/api/listasDePrecio/getById", params)
		return jsonResponse(data)
	})
}
