import type { Config, ApiClient } from "../types/index.js"
import { RATE_LIMITS } from "../types/index.js"
import { createAuthManager } from "./auth.js"
import { createRateLimiter } from "./rate-limiter.js"

export class UnauthorizedError extends Error {
	constructor() {
		super("Contabilium credentials are no longer valid")
		this.name = "UnauthorizedError"
	}
}

const buildUrl = (baseUrl: string, path: string, params?: Record<string, string>): string => {
	const url = new URL(path, baseUrl)
	if (params) {
		for (const [key, value] of Object.entries(params)) {
			url.searchParams.set(key, value)
		}
	}
	return url.toString()
}

export const createApiClient = (config: Config): ApiClient => {
	const auth = createAuthManager(config)
	const { tokens, windowMs } = RATE_LIMITS[config.country]
	const rateLimiter = createRateLimiter(tokens, windowMs)

	const doFetch = async (
		method: string,
		path: string,
		body?: unknown,
		params?: Record<string, string>,
	): Promise<Response> => {
		await rateLimiter()
		const token = await auth.getToken()
		const url = buildUrl(config.baseUrl, path, params)
		return fetch(url, {
			method,
			headers: {
				"Authorization": `Bearer ${token}`,
				...(body !== undefined ? { "Content-Type": "application/json" } : {}),
			},
			...(body !== undefined ? { body: JSON.stringify(body) } : {}),
		})
	}

	const request = async <T = unknown>(
		method: string,
		path: string,
		body?: unknown,
		params?: Record<string, string>,
	): Promise<T> => {
		let response = await doFetch(method, path, body, params)

		if (response.status === 401) {
			auth.clearToken()
			response = await doFetch(method, path, body, params)
			if (response.status === 401) {
				throw new UnauthorizedError()
			}
		}

		if (!response.ok) {
			const text = await response.text().catch(() => "")
			throw new Error(`API error ${response.status}: ${text}`)
		}

		const text = await response.text()
		if (!text) return undefined as T

		return JSON.parse(text) as T
	}

	return {
		get: <T = unknown>(path: string, params?: Record<string, string>) =>
			request<T>("GET", path, undefined, params),
		post: <T = unknown>(path: string, body?: unknown, params?: Record<string, string>) =>
			request<T>("POST", path, body, params),
		put: <T = unknown>(path: string, body?: unknown, params?: Record<string, string>) =>
			request<T>("PUT", path, body, params),
		del: <T = unknown>(path: string, params?: Record<string, string>) =>
			request<T>("DELETE", path, undefined, params),
	}
}
