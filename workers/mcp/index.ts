import { McpAgent } from "agents/mcp"
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { createApiClient } from "./client/index.js"
import { registerAllTools } from "./tools/index.js"
import { BASE_URLS } from "./types/index.js"
import type { Country } from "./types/index.js"

export class ContabiliumMCP extends McpAgent<Env> {
	server = new McpServer({ name: "contabilium", version: "1.0.0" })

	async init() {
		const country = (this.env.CONTABILIUM_COUNTRY || "ar") as Country
		const client = createApiClient({
			clientId: this.env.CONTABILIUM_CLIENT_ID,
			clientSecret: this.env.CONTABILIUM_CLIENT_SECRET,
			country,
			baseUrl: BASE_URLS[country],
		})
		registerAllTools(this.server, client)
	}
}
