const DEFAULT_TIMEOUT_MS = 30_000

export const createRateLimiter = (maxTokens: number, windowMs: number, timeoutMs = DEFAULT_TIMEOUT_MS) => {
	let tokens = maxTokens
	let lastRefill = Date.now()

	return async (): Promise<void> => {
		const now = Date.now()
		const elapsed = now - lastRefill
		tokens = Math.min(maxTokens, tokens + (elapsed / windowMs) * maxTokens)
		lastRefill = now

		if (tokens >= 1) {
			tokens -= 1
			return
		}

		const waitMs = ((1 - tokens) / maxTokens) * windowMs
		if (waitMs > timeoutMs) {
			throw new Error("Rate limit timeout — too many concurrent requests, try again later")
		}

		await new Promise((r) => setTimeout(r, waitMs))
		tokens = 0
	}
}
