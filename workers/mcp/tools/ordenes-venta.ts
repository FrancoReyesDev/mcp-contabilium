import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"
import type { ApiClient } from "../types/index.js"
import { jsonResponse } from "./helpers.js"

export const registerOrdenesVentaTools = (server: McpServer, client: ApiClient) => {
	server.registerTool("buscar_ordenes_venta", {
		description: "Search sales orders by date range. Optionally filter by text or integration ID.",
		inputSchema: {
			fechaDesde: z.string().describe("Start date (YYYY-MM-DD) — required"),
			fechaHasta: z.string().describe("End date (YYYY-MM-DD) — required"),
			filtro: z.string().optional().describe("Text filter"),
			page: z.number().optional().describe("Page number"),
			IDIntegracion: z.number().optional().describe("Integration ID filter"),
		},
		annotations: { readOnlyHint: true },
	}, async ({ fechaDesde, fechaHasta, filtro, page, IDIntegracion }) => {
		const params: Record<string, string> = { fechaDesde, fechaHasta }
		if (filtro) params.filtro = filtro
		if (page) params.page = String(page)
		if (IDIntegracion) params.IDIntegracion = String(IDIntegracion)
		const data = await client.get("/api/ordenesVenta/search", params)
		return jsonResponse(data)
	})

	server.registerTool("get_orden_venta", {
		description: "Get a sales order by ID. Returns full details including items, client, totals.",
		inputSchema: { id: z.number().describe("Sales order ID") },
		annotations: { readOnlyHint: true },
	}, async ({ id }) => {
		const data = await client.get("/api/ordenesVenta/", { id: String(id) })
		return jsonResponse(data)
	})

	server.registerTool("crear_orden_venta", {
		description: "Create a new sales order. Requires JSON string with idCliente and Items array.",
		inputSchema: {
			json: z.string().describe('JSON string: { "idCliente": 123, "Items": [{ "IdConcepto": 456, "Cantidad": 1, "PrecioUnitario": 100 }] }'),
		},
	}, async ({ json }) => {
		const body = JSON.parse(json)
		const data = await client.post("/api/ordenesVenta", body)
		return jsonResponse(data)
	})

	server.registerTool("cancelar_orden_venta", {
		description: "Cancel a sales order by ID.",
		inputSchema: { id: z.number().describe("Sales order ID to cancel") },
		annotations: { destructiveHint: true },
	}, async ({ id }) => {
		const data = await client.post("/api/ordenesVenta/Cancel", undefined, { id: String(id) })
		return jsonResponse(data)
	})

	server.registerTool("emitir_factura_orden_venta", {
		description: "Emit an electronic invoice for a sales order by order number and integration ID.",
		inputSchema: {
			nro: z.string().describe("Order number"),
			idIntegracion: z.number().describe("Integration ID"),
		},
	}, async ({ nro, idIntegracion }) => {
		const data = await client.get("/api/ordenesventa/emitirFE", { nro, idIntegracion: String(idIntegracion) })
		return jsonResponse(data)
	})

	server.registerTool("enviar_venta_ecommerce", {
		description: "Send an ecommerce sale (from marketplace/store) to Contabilium. Creates a sales order from external sale data. Requires JSON string with Cliente, Items, IDIntegracion.",
		inputSchema: {
			json: z.string().describe('JSON string: { "Cliente": { "Nombre": "...", "Apellido": "...", "TipoDocumento": "DNI", "Documento": "...", "Email": "...", ... }, "Items": [{ "Codigo": "SKU", "Cantidad": 1, "PrecioUnitario": 100 }], "IDIntegracion": 123, ... }'),
		},
	}, async ({ json }) => {
		const body = JSON.parse(json)
		const data = await client.post("/notificador/ecommerce", body)
		return jsonResponse(data)
	})
}
