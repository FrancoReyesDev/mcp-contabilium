import type { PaginatedResponse } from "../types/index.js"

export const textResponse = (text: string) => ({
	content: [{ type: "text" as const, text }],
})

export const errorResponse = (message: string) => ({
	content: [{ type: "text" as const, text: `Error: ${message}` }],
	isError: true,
})

export const jsonResponse = (data: unknown) => ({
	content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
})

export const paginatedResponse = <T>(data: PaginatedResponse<T>, label: string) => {
	if (!data.Items || data.Items.length === 0) {
		return textResponse(`No ${label} found.`)
	}
	const header = `${label} (${data.Items.length} of ${data.TotalItems}, page ${data.TotalPage})`
	const body = JSON.stringify(data.Items, null, 2)
	return textResponse(`## ${header}\n\n${body}`)
}

export const formatList = (items: unknown[], label: string) => {
	if (!Array.isArray(items) || items.length === 0) {
		return textResponse(`No ${label} found.`)
	}
	const body = JSON.stringify(items, null, 2)
	return textResponse(`## ${label}\n\n${body}`)
}
