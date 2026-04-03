import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"
import type { ApiClient, PaginatedResponse, Cliente } from "../types/index.js"
import type { PaginationStore } from "./pagination-store.js"
import { jsonResponse, paginatedResponse } from "./helpers.js"

export const registerClientesTools = (server: McpServer, client: ApiClient, store: PaginationStore) => {
	server.registerTool("buscar_clientes", {
		description: "Search clients/customers. Filter by CUIT, business name, first/last name. Returns paginated results.",
		inputSchema: {
			filtro: z.string().optional().describe("Search filter (CUIT, business name, name, surname)"),
			page: z.number().optional().describe("Page number (default 1)"),
			pageSize: z.number().optional().describe("Results per page (default 50, 0 = 50)"),
		},
		annotations: { readOnlyHint: true },
	}, async ({ filtro, page, pageSize }) => {
		const params: Record<string, string> = {}
		if (filtro) params.filtro = filtro
		if (page) params.page = String(page)
		if (pageSize) params.pageSize = String(pageSize)
		const endpoint = "/api/clientes/search"
		const data = await client.get<PaginatedResponse<Cliente>>(endpoint, params)
		return paginatedResponse(data, "Clients", page ?? 1, store, endpoint, params)
	})

	server.registerTool("get_cliente", {
		description: "Get a client/customer by ID. Returns full details including tax info, address, contact.",
		inputSchema: { id: z.number().describe("Client ID") },
		annotations: { readOnlyHint: true },
	}, async ({ id }) => {
		const data = await client.get("/api/clientes/", { id: String(id) })
		return jsonResponse(data)
	})

	server.registerTool("get_cliente_por_documento", {
		description: "Search a client by document type and number. tipoDoc: DNI, CUIT, CUIL, etc.",
		inputSchema: {
			tipoDoc: z.string().describe("Document type (DNI, CUIT, CUIL, etc.)"),
			nroDoc: z.string().describe("Document number"),
		},
		annotations: { readOnlyHint: true },
	}, async ({ tipoDoc, nroDoc }) => {
		const data = await client.get("/api/clientes/GetClientByDoc", { tipoDoc, nroDoc })
		return jsonResponse(data)
	})

	server.registerTool("get_datos_afip", {
		description: "Query AFIP data by CUIT number. Returns tax registration, address, business activities.",
		inputSchema: { documento: z.string().describe("CUIT number") },
		annotations: { readOnlyHint: true },
	}, async ({ documento }) => {
		const data = await client.get("/api/clientes/datosAfip", { documento })
		return jsonResponse(data)
	})

	server.registerTool("crear_cliente", {
		description: "Create a new client/customer. Returns the created client with its ID.",
		inputSchema: {
			RazonSocial: z.string().describe("Business name or full name"),
			NombreFantasia: z.string().optional().describe("Trade name"),
			CondicionIva: z.string().optional().describe("Tax condition: CF, RI, MO, EX, etc."),
			TipoDoc: z.string().optional().describe("Document type: DNI, CUIT, CUIL"),
			NroDoc: z.string().optional().describe("Document number"),
			Pais: z.string().optional().describe("Country name (e.g. Argentina)"),
			Provincia: z.string().optional().describe("Province name"),
			Ciudad: z.string().optional().describe("City name"),
			Domicilio: z.string().optional().describe("Address"),
			PisoDepto: z.string().optional().describe("Floor/apartment"),
			Cp: z.string().optional().describe("Postal code"),
			Telefono: z.string().optional().describe("Phone number"),
			Email: z.string().optional().describe("Email address"),
			Codigo: z.string().optional().describe("Client code"),
			Observaciones: z.string().optional().describe("Notes"),
			Personeria: z.string().optional().describe("F=physical person, J=legal entity"),
			IdPais: z.number().optional().describe("Country ID"),
			IdProvincia: z.number().optional().describe("Province ID"),
			IdCiudad: z.number().optional().describe("City ID"),
			IdListaPrecio: z.number().optional().describe("Price list ID"),
		},
	}, async (params) => {
		const data = await client.post("/api/clientes", params)
		return jsonResponse(data)
	})

	server.registerTool("actualizar_cliente", {
		description: "Update an existing client. Send all fields including unchanged ones.",
		inputSchema: {
			id: z.number().describe("Client ID"),
			RazonSocial: z.string().describe("Business name or full name"),
			NombreFantasia: z.string().optional().describe("Trade name"),
			CondicionIva: z.string().optional().describe("Tax condition"),
			TipoDoc: z.string().optional().describe("Document type"),
			NroDoc: z.string().optional().describe("Document number"),
			Pais: z.string().optional().describe("Country name"),
			Provincia: z.string().optional().describe("Province name"),
			Ciudad: z.string().optional().describe("City name"),
			Domicilio: z.string().optional().describe("Address"),
			PisoDepto: z.string().optional().describe("Floor/apartment"),
			Cp: z.string().optional().describe("Postal code"),
			Telefono: z.string().optional().describe("Phone"),
			Email: z.string().optional().describe("Email"),
			Codigo: z.string().optional().describe("Client code"),
			Observaciones: z.string().optional().describe("Notes"),
			Personeria: z.string().optional().describe("F=physical, J=legal"),
			IdPais: z.number().optional().describe("Country ID"),
			IdProvincia: z.number().optional().describe("Province ID"),
			IdCiudad: z.number().optional().describe("City ID"),
			IdListaPrecio: z.number().optional().describe("Price list ID"),
		},
	}, async ({ id, ...body }) => {
		const data = await client.put("/api/clientes", body, { id: String(id) })
		return jsonResponse(data)
	})

	server.registerTool("eliminar_cliente", {
		description: "Delete a client/customer by ID. This action cannot be undone.",
		inputSchema: { id: z.number().describe("Client ID to delete") },
		annotations: { destructiveHint: true },
	}, async ({ id }) => {
		const data = await client.del("/api/clientes", { id: String(id) })
		return jsonResponse(data)
	})
}
