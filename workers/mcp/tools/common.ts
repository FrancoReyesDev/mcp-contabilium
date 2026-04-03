import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"
import type { ApiClient } from "../types/index.js"
import { jsonResponse } from "./helpers.js"

export const registerCommonTools = (server: McpServer, client: ApiClient) => {
	server.registerTool("get_paises", {
		description: "List all available countries",
		annotations: { readOnlyHint: true },
	}, async () => {
		const data = await client.get("/api/common/paises")
		return jsonResponse(data)
	})

	server.registerTool("get_provincias", {
		description: "Get provinces/states of a country by country ID",
		inputSchema: { idPais: z.number().describe("Country ID") },
		annotations: { readOnlyHint: true },
	}, async ({ idPais }) => {
		const data = await client.get("/api/common/provincias", { idPais: String(idPais) })
		return jsonResponse(data)
	})

	server.registerTool("get_ciudades", {
		description: "Get cities of a province by province ID",
		inputSchema: { idProvincia: z.number().describe("Province ID") },
		annotations: { readOnlyHint: true },
	}, async ({ idProvincia }) => {
		const data = await client.get("/api/common/ciudades", { idProvincia: String(idProvincia) })
		return jsonResponse(data)
	})

	server.registerTool("get_info_usuario", {
		description: "Get authenticated account info (business name, CUIT, VAT condition, address, plan)",
		annotations: { readOnlyHint: true },
	}, async () => {
		const data = await client.get("/api/usuarios/obtenerinfo")
		return jsonResponse(data)
	})

	server.registerTool("get_rubros", {
		description: "List product categories. Optionally include subcategories.",
		inputSchema: { includeChilds: z.boolean().optional().describe("Include subcategories (default false)") },
		annotations: { readOnlyHint: true },
	}, async ({ includeChilds }) => {
		const params: Record<string, string> = {}
		if (includeChilds) params.includeChilds = "true"
		const data = await client.get("/api/conceptos/rubros", params)
		return jsonResponse(data)
	})

	server.registerTool("get_puntos_venta", {
		description: "List configured sales points",
		annotations: { readOnlyHint: true },
	}, async () => {
		const data = await client.get("/api/puntosdeventa/search")
		return jsonResponse(data)
	})

	server.registerTool("get_condiciones_venta", {
		description: "List configured sales conditions/terms",
		annotations: { readOnlyHint: true },
	}, async () => {
		const data = await client.get("/api/usuarios/condicionesVenta")
		return jsonResponse(data)
	})

	server.registerTool("get_monedas", {
		description: "List available currencies with exchange rates",
		annotations: { readOnlyHint: true },
	}, async () => {
		const data = await client.get("/api/monedas/search")
		return jsonResponse(data)
	})
}
