import { createRequestHandler } from "react-router"
import { readSessionToken, verifySession } from "../infra/jwt/index.js"
import { createD1UserRepo } from "../infra/db/index.js"
import { importMasterKey, decryptSecret } from "../infra/crypto/index.js"
import { canUseMcp } from "../domain/index.js"
import { createBillingProvider } from "../infra/billing/index.js"
import { renderConsentScreen } from "./consent-ui.js"

const requestHandler = createRequestHandler(
	() => import("virtual:react-router/server-build"),
	import.meta.env.MODE,
)

const parseCookie = (header: string | null, name: string): string | null => {
	if (!header) return null
	for (const c of header.split(";")) {
		const [k, ...rest] = c.trim().split("=")
		if (k === name) return rest.join("=")
	}
	return null
}

const handleGetAuthorize = async (request: Request, env: Env): Promise<Response> => {
	const oauthReqInfo = await env.OAUTH_PROVIDER.parseAuthRequest(request)
	const client = await env.OAUTH_PROVIDER.lookupClient(oauthReqInfo.clientId)

	const token = readSessionToken(request)
	if (!token) {
		const returnTo = new URL(request.url).pathname + new URL(request.url).search
		return Response.redirect(new URL(`/login?return_to=${encodeURIComponent(returnTo)}`, request.url).toString(), 302)
	}

	const session = await verifySession(env.JWT_SECRET, token)
	if (!session) {
		const returnTo = new URL(request.url).pathname + new URL(request.url).search
		return Response.redirect(new URL(`/login?return_to=${encodeURIComponent(returnTo)}`, request.url).toString(), 302)
	}

	const csrfToken = crypto.randomUUID()
	const oauthRequestEncoded = btoa(JSON.stringify(oauthReqInfo))

	const html = renderConsentScreen({
		clientName: client?.clientName || oauthReqInfo.clientId,
		userEmail: session.email,
		csrfToken,
		oauthRequestEncoded,
	})

	return new Response(html, {
		headers: {
			"Content-Type": "text/html; charset=utf-8",
			"Set-Cookie": `__csrf=${csrfToken}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`,
		},
	})
}

const handlePostAuthorize = async (request: Request, env: Env): Promise<Response> => {
	const formData = await request.formData()
	const csrfFromForm = formData.get("csrf_token") as string
	const csrfFromCookie = parseCookie(request.headers.get("cookie"), "__csrf")

	if (!csrfFromForm || csrfFromForm !== csrfFromCookie) {
		return new Response("CSRF token mismatch", { status: 403 })
	}

	const token = readSessionToken(request)
	if (!token) return new Response("Unauthorized", { status: 401 })

	const session = await verifySession(env.JWT_SECRET, token)
	if (!session) return new Response("Unauthorized", { status: 401 })

	const userRepo = createD1UserRepo(env.DB)
	const user = await userRepo.findById(session.sub)
	if (!user) return new Response("User not found", { status: 404 })

	const check = canUseMcp(user, Date.now())
	if (!check.ok) {
		const url = check.reason === "credentials_invalid"
			? "/dashboard/credentials"
			: "/dashboard/billing"
		return Response.redirect(new URL(url, request.url).toString(), 302)
	}

	const masterKey = await importMasterKey(env.MASTER_ENCRYPTION_KEY)
	const contabiliumSecret = await decryptSecret(
		masterKey,
		user.contabiliumSecretEncrypted,
		user.contabiliumSecretIv,
	)

	const oauthRequestEncoded = formData.get("oauth_request") as string
	const oauthReqInfo = JSON.parse(atob(oauthRequestEncoded))

	const { redirectTo } = await env.OAUTH_PROVIDER.completeAuthorization({
		request: oauthReqInfo,
		userId: user.id,
		scope: oauthReqInfo.scope || ["mcp"],
		props: {
			userId: user.id,
			clientId: user.contabiliumClientId,
			clientSecret: contabiliumSecret,
			country: user.country,
		},
		metadata: { label: user.email },
	})

	return new Response(null, {
		status: 302,
		headers: {
			Location: redirectTo,
			"Set-Cookie": "__csrf=; Max-Age=0; Path=/",
		},
	})
}

export const authorizeHandler: ExportedHandler<Env> = {
	async fetch(request, env, ctx) {
		const url = new URL(request.url)

		if (url.pathname === "/authorize") {
			if (request.method === "GET") return handleGetAuthorize(request, env)
			if (request.method === "POST") return handlePostAuthorize(request, env)
		}

		if (request.method === "POST" && url.pathname === "/api/billing/webhook") {
			const provider = createBillingProvider(env.BILLING_PROVIDER)
			const event = await provider.verifyWebhook(request)
			if (!event) return new Response("Invalid webhook", { status: 400 })

			const userRepo = createD1UserRepo(env.DB)
			if (event.type === "subscription.activated") {
				await userRepo.updateSubscription(event.userId, "active", Date.now() + 30 * 24 * 60 * 60 * 1000)
			} else if (event.type === "subscription.cancelled") {
				await userRepo.updateSubscription(event.userId, "expired", Date.now())
			}
			return new Response("ok", { status: 200 })
		}

		return requestHandler(request, { cloudflare: { env, ctx } })
	},
}
