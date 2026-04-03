import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"
import type { ApiClient, PaginatedResponse, Producto } from "../types/index.js"
import type { PaginationStore } from "./pagination-store.js"
import { jsonResponse, paginatedResponse } from "./helpers.js"

export const registerProductosTools = (server: McpServer, client: ApiClient, store: PaginationStore) => {
	server.registerTool("buscar_productos", {
		description: "Search products/services. Filter by code, name, or barcode. Returns paginated results.",
		inputSchema: {
			filtro: z.string().optional().describe("Search filter (code, name, or barcode)"),
			page: z.number().optional().describe("Page number (default 1)"),
			pageSize: z.number().optional().describe("Results per page (default 50, 0 = 50)"),
		},
		annotations: { readOnlyHint: true },
	}, async ({ filtro, page, pageSize }) => {
		const params: Record<string, string> = {}
		if (filtro) params.filtro = filtro
		if (page) params.page = String(page)
		if (pageSize) params.pageSize = String(pageSize)
		const endpoint = "/api/conceptos/search"
		const data = await client.get<PaginatedResponse<Producto>>(endpoint, params)
		return paginatedResponse(data, "Products", page ?? 1, store, endpoint, params)
	})

	server.registerTool("get_producto", {
		description: "Get a product/service by ID. Returns full details including price, cost, stock, category.",
		inputSchema: { id: z.number().describe("Product ID") },
		annotations: { readOnlyHint: true },
	}, async ({ id }) => {
		const data = await client.get("/api/conceptos/", { id: String(id) })
		return jsonResponse(data)
	})

	server.registerTool("get_producto_por_codigo", {
		description: "Get a product/service by its code/SKU.",
		inputSchema: { codigo: z.string().describe("Product code (SKU)") },
		annotations: { readOnlyHint: true },
	}, async ({ codigo }) => {
		const data = await client.get("/api/conceptos/getByCodigo", { codigo })
		return jsonResponse(data)
	})

	server.registerTool("crear_producto", {
		description: "Create a new product or service. Tipo: P=product, S=service. Estado: A=active, I=inactive.",
		inputSchema: {
			Nombre: z.string().describe("Product name"),
			Codigo: z.string().optional().describe("Product code (SKU)"),
			CodigoOem: z.string().optional().describe("OEM code"),
			CodigoBarras: z.string().optional().describe("Barcode"),
			CodigoProveedor: z.string().optional().describe("Supplier code"),
			Descripcion: z.string().optional().describe("Description"),
			Precio: z.number().describe("Sale price (net, without VAT)"),
			PrecioFinal: z.number().optional().describe("Final price (with VAT)"),
			Iva: z.number().optional().describe("VAT percentage (e.g. 21, 10.5)"),
			CostoInterno: z.number().optional().describe("Internal cost"),
			Rentabilidad: z.number().optional().describe("Profitability percentage"),
			StockMinimo: z.number().optional().describe("Minimum stock alert threshold"),
			Estado: z.string().optional().describe("Status: A=active, I=inactive"),
			Tipo: z.string().optional().describe("Type: P=product, S=service"),
			IdRubro: z.string().optional().describe("Category ID"),
			IdSubrubro: z.string().optional().describe("Subcategory ID"),
			IDMoneda: z.number().optional().describe("Currency ID"),
		},
	}, async (params) => {
		const data = await client.post("/api/conceptos/", params)
		return jsonResponse(data)
	})

	server.registerTool("actualizar_producto", {
		description: "Update an existing product/service. Send all fields including unchanged ones.",
		inputSchema: {
			id: z.number().describe("Product ID"),
			Nombre: z.string().describe("Product name"),
			Codigo: z.string().optional().describe("Product code (SKU)"),
			CodigoOem: z.string().optional().describe("OEM code"),
			CodigoBarras: z.string().optional().describe("Barcode"),
			CodigoProveedor: z.string().optional().describe("Supplier code"),
			Descripcion: z.string().optional().describe("Description"),
			Precio: z.number().describe("Sale price (net, without VAT)"),
			PrecioFinal: z.number().optional().describe("Final price (with VAT)"),
			Iva: z.number().optional().describe("VAT percentage"),
			CostoInterno: z.number().optional().describe("Internal cost"),
			Rentabilidad: z.number().optional().describe("Profitability percentage"),
			StockMinimo: z.number().optional().describe("Minimum stock alert threshold"),
			Estado: z.string().optional().describe("Status: A=active, I=inactive"),
			Tipo: z.string().optional().describe("Type: P=product, S=service"),
			IdRubro: z.string().optional().describe("Category ID"),
			IdSubrubro: z.string().optional().describe("Subcategory ID"),
			IDMoneda: z.number().optional().describe("Currency ID"),
		},
	}, async ({ id, ...body }) => {
		const data = await client.put("/api/conceptos/", body, { id: String(id) })
		return jsonResponse(data)
	})

	server.registerTool("eliminar_producto", {
		description: "Delete a product/service by ID. This action cannot be undone.",
		inputSchema: { id: z.number().describe("Product ID to delete") },
		annotations: { destructiveHint: true },
	}, async ({ id }) => {
		const data = await client.del("/api/conceptos/", { id: String(id) })
		return jsonResponse(data)
	})

	server.registerTool("get_producto_ecommerce", {
		description: "Get product info for ecommerce integration: stock and price by integration. Useful for marketplace sync.",
		inputSchema: {
			idIntegracion: z.number().describe("Integration ID"),
			codigo: z.string().describe("Product code (SKU)"),
			page: z.number().optional().describe("Page number"),
			pageSize: z.number().optional().describe("Results per page"),
		},
		annotations: { readOnlyHint: true },
	}, async ({ idIntegracion, codigo, page, pageSize }) => {
		const params: Record<string, string> = {
			idIntegracion: String(idIntegracion),
			codigo,
		}
		if (page) params.page = String(page)
		if (pageSize) params.pageSize = String(pageSize)
		const data = await client.get("/api/conceptos/getInfoForEcommerce", params)
		return jsonResponse(data)
	})
}
