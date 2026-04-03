export type PaginationState = {
	endpoint: string
	params: Record<string, string>
	currentPage: number
	totalPages: number
}

export type PaginationStore = {
	get: () => PaginationState | null
	set: (state: PaginationState) => void
}

export const createPaginationStore = (): PaginationStore => {
	let state: PaginationState | null = null

	return {
		get: () => state,
		set: (newState) => { state = newState },
	}
}
