import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import type { ApiClient, PaginatedResponse } from "../types/index.js"
import type { PaginationStore } from "./pagination-store.js"
import { paginatedResponse, textResponse } from "./helpers.js"

export const registerPaginacionTools = (server: McpServer, client: ApiClient, store: PaginationStore) => {
	server.registerTool("siguiente_pagina", {
		description: "Get the next page of the last paginated search. No parameters needed — uses the context from the previous search automatically.",
	}, async () => {
		const state = store.get()
		if (!state) {
			return textResponse("No previous search to paginate. Run a search tool first.")
		}

		if (state.currentPage >= state.totalPages) {
			return textResponse(`Already on the last page (${state.currentPage} of ${state.totalPages}). No more results.`)
		}

		const nextPage = state.currentPage + 1
		const params = { ...state.params, page: String(nextPage) }
		const data = await client.get<PaginatedResponse<unknown>>(state.endpoint, params)

		return paginatedResponse(data, "Results", nextPage, store, state.endpoint, state.params)
	})
}
