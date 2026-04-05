import type { Country } from "../../domain/user.js"

const BASE_URLS: Record<Country, string> = {
	ar: "https://rest.contabilium.com",
	cl: "https://rest.contabilium.cl",
	uy: "https://rest.contabilium.com.uy",
}

export type ValidateInput = {
	clientId: string
	clientSecret: string
	country: Country
}

export type ValidateResult =
	| { ok: true }
	| { ok: false; reason: "invalid" | "network" }

export const validateContabiliumCredentials = async (
	input: ValidateInput,
): Promise<ValidateResult> => {
	try {
		const response = await fetch(`${BASE_URLS[input.country]}/token`, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: new URLSearchParams({
				grant_type: "client_credentials",
				client_id: input.clientId,
				client_secret: input.clientSecret,
			}),
		})

		if (response.ok) return { ok: true }
		if (response.status === 400 || response.status === 401) {
			return { ok: false, reason: "invalid" }
		}
		return { ok: false, reason: "network" }
	} catch {
		return { ok: false, reason: "network" }
	}
}
