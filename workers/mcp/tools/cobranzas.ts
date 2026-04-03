import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"
import type { ApiClient } from "../types/index.js"
import { jsonResponse } from "./helpers.js"

export const registerCobranzasTools = (server: McpServer, client: ApiClient) => {
	server.registerTool("get_cobranza", {
		description: "Get a collection/payment record by ID.",
		inputSchema: { id: z.number().describe("Collection ID") },
		annotations: { readOnlyHint: true },
	}, async ({ id }) => {
		const data = await client.get("/api/cobranzas", { id: String(id) })
		return jsonResponse(data)
	})
}
