import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"
import type { ApiClient, PaginatedResponse, StockItem } from "../types/index.js"
import type { PaginationStore } from "./pagination-store.js"
import { jsonResponse, paginatedResponse } from "./helpers.js"

export const registerInventariosTools = (server: McpServer, client: ApiClient, store: PaginationStore) => {
	server.registerTool("get_depositos", {
		description: "List all warehouse deposits/locations.",
		annotations: { readOnlyHint: true },
	}, async () => {
		const data = await client.get("/api/inventarios/getDepositos")
		return jsonResponse(data)
	})

	server.registerTool("get_stock_por_deposito", {
		description: "Get stock levels for all products in a specific deposit. Returns paginated results.",
		inputSchema: {
			id: z.number().describe("Deposit ID"),
			page: z.number().optional().describe("Page number"),
			pageSize: z.number().optional().describe("Results per page"),
		},
		annotations: { readOnlyHint: true },
	}, async ({ id, page, pageSize }) => {
		const params: Record<string, string> = { id: String(id) }
		if (page) params.page = String(page)
		if (pageSize) params.pageSize = String(pageSize)
		const endpoint = "/api/inventarios/getStockByDeposito"
		const data = await client.get<PaginatedResponse<StockItem>>(endpoint, params)
		return paginatedResponse(data, "Stock", page ?? 1, store, endpoint, params)
	})

	server.registerTool("get_stock_por_sku", {
		description: "Get stock of a product across all deposits by its code/SKU. Returns total stock and per-deposit breakdown.",
		inputSchema: { codigo: z.string().describe("Product code (SKU)") },
		annotations: { readOnlyHint: true },
	}, async ({ codigo }) => {
		const data = await client.get("/api/inventarios/getStockBySKU", { codigo })
		return jsonResponse(data)
	})

	server.registerTool("modificar_stock", {
		description: "Modify stock quantity of a product in a specific deposit. Positive to add, negative to subtract.",
		inputSchema: {
			idDeposito: z.number().describe("Deposit ID"),
			idConcepto: z.number().describe("Product ID"),
			cantidad: z.number().describe("Quantity to add (positive) or subtract (negative)"),
		},
	}, async ({ idDeposito, idConcepto, cantidad }) => {
		const params = {
			id: String(idDeposito),
			idConcepto: String(idConcepto),
			cantidad: String(cantidad),
		}
		const data = await client.post("/api/inventarios/modificarStock", undefined, params)
		return jsonResponse(data)
	})

	server.registerTool("movimiento_interno", {
		description: "Transfer stock between two deposits. Moves a quantity of a product from origin to destination.",
		inputSchema: {
			idDepositoOrigen: z.number().describe("Origin deposit ID"),
			idDepositoDestino: z.number().describe("Destination deposit ID"),
			codigo: z.string().describe("Product code (SKU)"),
			cantidad: z.number().describe("Quantity to transfer"),
		},
	}, async ({ idDepositoOrigen, idDepositoDestino, codigo, cantidad }) => {
		const params = {
			idDepositoOrigen: String(idDepositoOrigen),
			idDepositoDestino: String(idDepositoDestino),
			codigo,
			cantidad: String(cantidad),
		}
		const data = await client.post("/api/inventarios/movimientoInterno", undefined, params)
		return jsonResponse(data)
	})

	server.registerTool("get_novedades_stock", {
		description: "Get stock changes/movements since a given timestamp. Use to track inventory changes over time.",
		inputSchema: {
			timestamp: z.string().describe("Start date (YYYY-MM-DD or ISO format)"),
			skip: z.number().optional().describe("Number of records to skip (for pagination)"),
		},
		annotations: { readOnlyHint: true },
	}, async ({ timestamp, skip }) => {
		const params: Record<string, string> = { timestamp }
		if (skip) params.skip = String(skip)
		const data = await client.get("/api/stock/Novedades", params)
		return jsonResponse(data)
	})
}
