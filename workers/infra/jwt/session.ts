import { SignJWT, jwtVerify } from "jose"

const SESSION_COOKIE = "mcp_session"
const SESSION_DURATION = "7d"
const SESSION_MAX_AGE = 60 * 60 * 24 * 7

export type SessionPayload = {
	sub: string
	email: string
}

const getSecretBytes = (secret: string): Uint8Array =>
	new TextEncoder().encode(secret)

export const signSession = async (
	secret: string,
	payload: SessionPayload,
): Promise<string> =>
	new SignJWT({ email: payload.email })
		.setProtectedHeader({ alg: "HS256" })
		.setSubject(payload.sub)
		.setIssuedAt()
		.setExpirationTime(SESSION_DURATION)
		.sign(getSecretBytes(secret))

export const verifySession = async (
	secret: string,
	token: string,
): Promise<SessionPayload | null> => {
	try {
		const { payload } = await jwtVerify(token, getSecretBytes(secret))
		if (typeof payload.sub !== "string" || typeof payload.email !== "string") {
			return null
		}
		return { sub: payload.sub, email: payload.email }
	} catch {
		return null
	}
}

export const buildSessionCookie = (token: string): string =>
	`${SESSION_COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_MAX_AGE}`

export const clearSessionCookie = (): string =>
	`${SESSION_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`

const parseCookie = (cookieHeader: string | null, name: string): string | null => {
	if (!cookieHeader) return null
	const cookies = cookieHeader.split(";").map((c) => c.trim())
	for (const cookie of cookies) {
		const [key, ...rest] = cookie.split("=")
		if (key === name) return rest.join("=")
	}
	return null
}

export const readSessionToken = (request: Request): string | null =>
	parseCookie(request.headers.get("cookie"), SESSION_COOKIE)
