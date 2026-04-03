import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"
import type { ApiClient, PaginatedResponse, ComprobanteListItem } from "../types/index.js"
import type { PaginationStore } from "./pagination-store.js"
import { jsonResponse, paginatedResponse } from "./helpers.js"

const parseJsonBody = (jsonString: string): unknown => {
	try {
		return JSON.parse(jsonString)
	} catch {
		throw new Error("Invalid JSON in body parameter")
	}
}

export const registerComprobantesTools = (server: McpServer, client: ApiClient, store: PaginationStore) => {
	server.registerTool("buscar_comprobantes", {
		description: "Search invoices/vouchers by date range and optional text filter. Returns paginated results. WARNING: each voucher is large, use a small pageSize (e.g. 5-10) to avoid exceeding response limits.",
		inputSchema: {
			fechaDesde: z.string().optional().describe("Start date (YYYY-MM-DD)"),
			fechaHasta: z.string().optional().describe("End date (YYYY-MM-DD)"),
			filtro: z.string().optional().describe("Text filter"),
			page: z.number().optional().describe("Page number"),
			pageSize: z.number().optional().describe("Results per page (API default 50 — use 5-10 to avoid large responses)"),
		},
		annotations: { readOnlyHint: true },
	}, async ({ fechaDesde, fechaHasta, filtro, page, pageSize }) => {
		const params: Record<string, string> = {}
		if (fechaDesde) params.fechaDesde = fechaDesde
		if (fechaHasta) params.fechaHasta = fechaHasta
		if (filtro) params.filtro = filtro
		if (page) params.page = String(page)
		if (pageSize) params.pageSize = String(pageSize)
		const endpoint = "/api/comprobantes/search"
		const data = await client.get<PaginatedResponse<ComprobanteListItem>>(endpoint, params)
		return paginatedResponse(data, "Vouchers", page ?? 1, store, endpoint, params)
	})

	server.registerTool("get_comprobante", {
		description: "Get a voucher/invoice by ID. Returns full details including items, taxes, payments.",
		inputSchema: { id: z.number().describe("Voucher ID") },
		annotations: { readOnlyHint: true },
	}, async ({ id }) => {
		const data = await client.get("/api/comprobantes/", { id: String(id) })
		return jsonResponse(data)
	})

	server.registerTool("crear_comprobante", {
		description: "Create a draft voucher/invoice. Must be emitted separately with emitir_factura. Requires JSON string with IdCliente, TipoFc, PuntoVenta, Items array.",
		inputSchema: {
			json: z.string().describe('JSON string: { "IdCliente": 123, "TipoFc": "FCA", "PuntoVenta": 1, "Items": [{ "IdConcepto": 456, "Cantidad": 1, "PrecioUnitario": 100 }] }'),
		},
	}, async ({ json }) => {
		const body = parseJsonBody(json)
		const data = await client.post("/api/comprobantes/crear", body)
		return jsonResponse(data)
	})

	server.registerTool("actualizar_comprobante", {
		description: "Update a draft voucher/invoice. Cannot update already emitted vouchers.",
		inputSchema: {
			id: z.number().describe("Voucher ID"),
			json: z.string().describe("JSON string with updated voucher data"),
		},
	}, async ({ id, json }) => {
		const body = parseJsonBody(json)
		const data = await client.put("/api/comprobantes/", body, { id: String(id) })
		return jsonResponse(data)
	})

	server.registerTool("eliminar_comprobante", {
		description: "Delete a draft voucher/invoice. Cannot delete already emitted vouchers.",
		inputSchema: { id: z.number().describe("Voucher ID to delete") },
		annotations: { destructiveHint: true },
	}, async ({ id }) => {
		const data = await client.del("/api/comprobantes/", { id: String(id) })
		return jsonResponse(data)
	})

	server.registerTool("emitir_factura_cobrada", {
		description: "Emit an electronic invoice and charge it in one step. Returns CAE, invoice number, and PDF URL. Requires JSON string with IdCliente, TipoFc, Items, CondicionVenta.",
		inputSchema: {
			json: z.string().describe('JSON string: { "IdCliente": 123, "TipoFc": "FCA", "PuntoVenta": 1, "Items": [...], "CondicionVenta": "Efectivo" }'),
		},
	}, async ({ json }) => {
		const body = parseJsonBody(json)
		const data = await client.post("/api/comprobantes/emitirFECobrada", body)
		return jsonResponse(data)
	})

	server.registerTool("emitir_factura", {
		description: "Emit an electronic invoice from an existing draft voucher. Returns CAE and invoice number.",
		inputSchema: { id: z.number().describe("Draft voucher ID to emit") },
	}, async ({ id }) => {
		const data = await client.get("/api/comprobantes/emitirFE", { id: String(id) })
		return jsonResponse(data)
	})

	server.registerTool("obtener_pdf_comprobante", {
		description: "Get the PDF URL of an emitted voucher/invoice.",
		inputSchema: { id: z.number().describe("Voucher ID") },
		annotations: { readOnlyHint: true },
	}, async ({ id }) => {
		const data = await client.get("/api/comprobantes/obtenerPdf/", { id: String(id) })
		return jsonResponse(data)
	})

	server.registerTool("cobrar_comprobante", {
		description: "Register a payment/collection for an existing voucher. Requires JSON string with IdComprobante, Importe, IdCondicionVenta.",
		inputSchema: {
			json: z.string().describe('JSON string: { "IdComprobante": 123, "Importe": 1000, "IdCondicionVenta": 456 }'),
		},
	}, async ({ json }) => {
		const body = parseJsonBody(json)
		const data = await client.post("/api/comprobantes/cobrar", body)
		return jsonResponse(data)
	})
}
