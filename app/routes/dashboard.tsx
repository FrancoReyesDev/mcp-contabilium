import { useState } from "react"
import { Form, redirect, useActionData, useLoaderData } from "react-router"
import { z } from "zod"
import type { Route } from "./+types/dashboard"
import { requireUser } from "~/lib/auth.server"
import { getServices } from "~/lib/context.server"
import { parseFormData } from "~/lib/zod"
import { validateContabiliumCredentials } from "../../workers/infra/contabilium/index.js"
import { encryptSecret } from "../../workers/infra/crypto/index.js"
import { clearSessionCookie } from "../../workers/infra/jwt/index.js"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"

export async function loader({ request, context }: Route.LoaderArgs) {
	const user = await requireUser(request, context)
	const origin = new URL(request.url).origin
	const { items } = await context.cloudflare.env.OAUTH_PROVIDER.listUserGrants(user.id)
	return {
		user: {
			email: user.email,
			country: user.country,
			credentialsStatus: user.credentialsStatus,
			subscriptionStatus: user.subscriptionStatus,
			subscriptionExpiresAt: user.subscriptionExpiresAt,
		},
		mcpUrl: `${origin}/mcp`,
		grants: items,
	}
}

const CredentialsSchema = z.object({ password: z.string().min(1) })

export async function action({ request, context }: Route.ActionArgs) {
	const user = await requireUser(request, context)
	const formData = await request.formData()
	const intent = formData.get("intent")

	if (intent === "logout") {
		return redirect("/login", { headers: { "Set-Cookie": clearSessionCookie() } })
	}
	if (intent === "revoke") {
		const grantId = formData.get("grantId") as string
		if (grantId) await context.cloudflare.env.OAUTH_PROVIDER.revokeGrant(grantId, user.id)
		return null
	}
	if (intent === "mock-activate") {
		const services = await getServices(context)
		await services.userRepo.updateSubscription(user.id, "active", Date.now() + 30 * 24 * 60 * 60 * 1000)
		return null
	}
	if (intent === "update-credentials") {
		const parsed = parseFormData(CredentialsSchema, formData)
		if (!parsed.ok) return { credentialError: "Password requerida" }
		const validation = await validateContabiliumCredentials({ clientId: user.email, clientSecret: parsed.data.password, country: user.country })
		if (!validation.ok) return { credentialError: validation.reason === "invalid" ? "Password inválida" : "Error de red" }
		const services = await getServices(context)
		const encrypted = await encryptSecret(services.masterKey, parsed.data.password)
		await services.userRepo.updateContabiliumSecret(user.id, encrypted.ciphertext, encrypted.iv)
		return { credentialSuccess: true }
	}
	return null
}

export default function Dashboard() {
	const { user, mcpUrl, grants } = useLoaderData<typeof loader>()
	const actionData = useActionData<typeof action>()
	const [copied, setCopied] = useState(false)

	const copy = (text: string) => {
		navigator.clipboard.writeText(text)
		setCopied(true)
		setTimeout(() => setCopied(false), 1500)
	}

	const daysLeft = Math.max(0, Math.ceil((user.subscriptionExpiresAt - Date.now()) / 86400000))

	return (
		<div className="min-h-screen bg-background text-foreground">
			<header className="border-b border-border bg-[#141414]">
				<div className="max-w-3xl mx-auto px-8 h-14 flex items-center justify-between">
					<span className="text-base font-semibold tracking-tight text-foreground">MCP Contabilium</span>
					<div className="flex items-center gap-4">
						<span className="text-sm text-muted-foreground">{user.email}</span>
						<Form method="post">
							<input type="hidden" name="intent" value="logout" />
							<Button variant="outline" size="sm">Salir</Button>
						</Form>
					</div>
				</div>
			</header>

			<main className="max-w-3xl mx-auto px-8 py-12 space-y-8">
				{user.credentialsStatus === "invalid" && <CredentialsAlert actionData={actionData} />}
				<McpUrlCard mcpUrl={mcpUrl} copied={copied} onCopy={copy} />
				<SubscriptionCard status={user.subscriptionStatus} daysLeft={daysLeft} />
				<ConnectionsCard grants={grants} />
			</main>
		</div>
	)
}

function McpUrlCard({ mcpUrl, copied, onCopy }: { mcpUrl: string; copied: boolean; onCopy: (t: string) => void }) {
	return (
		<Card>
			<CardHeader className="pb-4">
				<CardTitle className="text-lg">Tu MCP Server</CardTitle>
			</CardHeader>
			<CardContent className="space-y-4">
				<div className="flex gap-2">
					<code className="flex-1 text-sm bg-background border border-border px-4 py-2.5 rounded-sm font-mono break-all text-foreground">
						{mcpUrl}
					</code>
					<Button onClick={() => onCopy(mcpUrl)} className="shrink-0">
						{copied ? "✓" : "Copiar"}
					</Button>
				</div>
				<p className="text-sm text-muted-foreground leading-relaxed">
					Agregá esta URL en Claude.ai, Claude Desktop o cualquier cliente MCP. Al conectar, se abrirá una ventana para autorizar el acceso.
				</p>
			</CardContent>
		</Card>
	)
}

function SubscriptionCard({ status, daysLeft }: { status: string; daysLeft: number }) {
	return (
		<Card>
			<CardContent className="flex items-center justify-between py-6 px-6">
				<div className="flex items-center gap-3">
					<span className="text-sm font-semibold text-foreground">Suscripción</span>
					<Badge variant={status === "active" ? "default" : status === "trial" ? "secondary" : "destructive"}>
						{status}
					</Badge>
					{status === "trial" && <span className="text-sm text-muted-foreground">{daysLeft} días restantes</span>}
				</div>
				{status !== "active" && (
					<Form method="post">
						<input type="hidden" name="intent" value="mock-activate" />
						<Button variant="outline" size="sm">Activar suscripción</Button>
					</Form>
				)}
			</CardContent>
		</Card>
	)
}

function ConnectionsCard({ grants }: { grants: any[] }) {
	return (
		<Card>
			<CardHeader className="pb-4">
				<CardTitle className="text-lg">Conexiones</CardTitle>
			</CardHeader>
			<CardContent>
				{grants.length === 0 ? (
					<p className="text-sm text-muted-foreground">Las conexiones aparecen cuando autorizás un cliente MCP.</p>
				) : (
					<div className="divide-y divide-border">
						{grants.map((grant) => (
							<div key={grant.id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
								<div>
									<div className="text-sm font-medium text-foreground">{grant.metadata?.label || grant.clientId}</div>
									<div className="text-xs text-muted-foreground">Creado: {new Date(grant.createdAt * 1000).toLocaleDateString("es-AR")}</div>
								</div>
								<Form method="post">
									<input type="hidden" name="intent" value="revoke" />
									<input type="hidden" name="grantId" value={grant.id} />
									<Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">Revocar</Button>
								</Form>
							</div>
						))}
					</div>
				)}
			</CardContent>
		</Card>
	)
}

function CredentialsAlert({ actionData }: { actionData: any }) {
	return (
		<Alert variant="destructive">
			<AlertDescription>
				<div className="space-y-3">
					<p className="text-sm">Tus credenciales de Contabilium ya no son válidas. Ingresá tu nueva password.</p>
					{actionData?.credentialSuccess && <p className="text-sm text-green-400">Credenciales actualizadas</p>}
					{actionData?.credentialError && <p className="text-sm text-destructive">{actionData.credentialError}</p>}
					<Form method="post" className="flex gap-2">
						<input type="hidden" name="intent" value="update-credentials" />
						<Input name="password" type="password" placeholder="Nueva password" className="flex-1" />
						<Button type="submit" variant="outline" className="shrink-0">Actualizar</Button>
					</Form>
				</div>
			</AlertDescription>
		</Alert>
	)
}
