import type { PaginatedResponse } from "../types/index.js"
import type { PaginationStore } from "./pagination-store.js"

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

export const paginatedResponse = <T>(
	data: PaginatedResponse<T>,
	label: string,
	currentPage: number,
	store?: PaginationStore,
	endpoint?: string,
	params?: Record<string, string>,
) => {
	if (!data.Items || data.Items.length === 0) {
		return textResponse(`No ${label} found.`)
	}

	const hasMore = currentPage < data.TotalPage
	const header = `${label} (page ${currentPage} of ${data.TotalPage}, ${data.TotalItems} total)`
	const body = JSON.stringify(data.Items, null, 2)
	const footer = hasMore ? `\n\nUse \`siguiente_pagina\` to get page ${currentPage + 1}.` : ""

	if (store && endpoint && params) {
		store.set({ endpoint, params, currentPage, totalPages: data.TotalPage })
	}

	return textResponse(`## ${header}\n\n${body}${footer}`)
}

export const formatList = (items: unknown[], label: string) => {
	if (!Array.isArray(items) || items.length === 0) {
		return textResponse(`No ${label} found.`)
	}
	const body = JSON.stringify(items, null, 2)
	return textResponse(`## ${label}\n\n${body}`)
}
