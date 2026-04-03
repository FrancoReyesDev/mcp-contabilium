import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"
import type { ApiClient } from "../types/index.js"
import { jsonResponse } from "./helpers.js"

export const registerProveedoresTools = (server: McpServer, client: ApiClient) => {
	server.registerTool("get_proveedor", {
		description: "Get a supplier by ID. Returns supplier details including name, CUIT, address, contact info.",
		inputSchema: { id: z.number().describe("Supplier ID") },
		annotations: { readOnlyHint: true },
	}, async ({ id }) => {
		const data = await client.get("/api/proveedores/obtener", { id: String(id) })
		return jsonResponse(data)
	})

	server.registerTool("crear_proveedor", {
		description: "Create a new supplier. Returns the created supplier with its ID.",
		inputSchema: {
			RazonSocial: z.string().describe("Business name"),
			NombreFantasia: z.string().optional().describe("Trade name"),
			CondicionIva: z.string().optional().describe("Tax condition: RI, MO, CF, EX, etc."),
			TipoDoc: z.string().optional().describe("Document type: DNI, CUIT, CUIL"),
			NroDoc: z.string().optional().describe("Document number"),
			Domicilio: z.string().optional().describe("Address"),
			Telefono: z.string().optional().describe("Phone number"),
			Email: z.string().optional().describe("Email address"),
			Codigo: z.string().optional().describe("Supplier code"),
			IdProvincia: z.number().optional().describe("Province ID"),
			IdCiudad: z.number().optional().describe("City ID"),
		},
	}, async (params) => {
		const data = await client.post("/api/proveedores/crear", params)
		return jsonResponse(data)
	})

	server.registerTool("actualizar_proveedor", {
		description: "Update an existing supplier. Send all fields including unchanged ones.",
		inputSchema: {
			Id: z.number().describe("Supplier ID"),
			RazonSocial: z.string().describe("Business name"),
			NombreFantasia: z.string().optional().describe("Trade name"),
			CondicionIva: z.string().optional().describe("Tax condition"),
			TipoDoc: z.string().optional().describe("Document type"),
			NroDoc: z.string().optional().describe("Document number"),
			Domicilio: z.string().optional().describe("Address"),
			Telefono: z.string().optional().describe("Phone number"),
			Email: z.string().optional().describe("Email address"),
			Codigo: z.string().optional().describe("Supplier code"),
			IdProvincia: z.number().optional().describe("Province ID"),
			IdCiudad: z.number().optional().describe("City ID"),
		},
	}, async (params) => {
		const data = await client.put("/api/proveedores/actualizar", params)
		return jsonResponse(data)
	})
}
