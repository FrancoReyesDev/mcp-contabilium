import type { Config } from "../types/index.js"

type CachedToken = { token: string; expiresAt: number }

export const createAuthManager = (config: Config) => {
	let cached: CachedToken | null = null

	const getToken = async (): Promise<string> => {
		if (cached && Date.now() < cached.expiresAt - 60_000) {
			return cached.token
		}

		const response = await fetch(`${config.baseUrl}/token`, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: new URLSearchParams({
				grant_type: "client_credentials",
				client_id: config.clientId,
				client_secret: config.clientSecret,
			}),
		})

		if (!response.ok) {
			throw new Error(`Auth failed: ${response.status} ${response.statusText}`)
		}

		const data = await response.json() as { access_token: string; expires_in: number }
		cached = {
			token: data.access_token,
			expiresAt: Date.now() + data.expires_in * 1000,
		}
		return cached.token
	}

	const clearToken = () => {
		cached = null
	}

	return { getToken, clearToken }
}
