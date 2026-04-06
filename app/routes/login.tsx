import { Form, Link, redirect, useActionData } from "react-router"
import { z } from "zod"
import type { Route } from "./+types/login"
import { getOptionalUser } from "~/lib/auth.server"
import { getServices } from "~/lib/context.server"
import { parseFormData } from "~/lib/zod"
import { validateContabiliumCredentials } from "../../workers/infra/contabilium/index.js"
import { encryptSecret } from "../../workers/infra/crypto/index.js"
import { signSession, buildSessionCookie } from "../../workers/infra/jwt/index.js"
import { trialExpiry } from "../../workers/domain/index.js"
import type { Country } from "../../workers/domain/index.js"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const LoginSchema = z.object({
	email: z.string().email(),
	password: z.string().min(1),
	country: z.enum(["ar", "cl", "uy"]).optional(),
	terms: z.string().optional(),
})

export async function loader({ request, context }: Route.LoaderArgs) {
	const user = await getOptionalUser(request, context)
	if (user) throw redirect("/dashboard")
	return null
}

export async function action({ request, context }: Route.ActionArgs) {
	const formData = await request.formData()
	const parsed = parseFormData(LoginSchema, formData)
	if (!parsed.ok) return { errors: parsed.errors, values: Object.fromEntries(formData) }

	if (!parsed.data.terms) {
		return { errors: { terms: "Debés aceptar los Términos y la Política de Privacidad" }, values: { email: parsed.data.email, country: parsed.data.country } }
	}

	const { email, password, country: formCountry } = parsed.data
	const services = await getServices(context)
	const defaultCountry = (context.cloudflare.env.CONTABILIUM_COUNTRY || "ar") as Country
	const country = formCountry ?? defaultCountry

	const validation = await validateContabiliumCredentials({ clientId: email, clientSecret: password, country })
	if (!validation.ok) {
		return {
			errors: { form: validation.reason === "invalid" ? "Las credenciales de Contabilium son inválidas" : "Error de red al validar las credenciales" },
			values: { email, country },
		}
	}

	const existing = await services.userRepo.findByEmail(email)
	const contabiliumEncrypted = await encryptSecret(services.masterKey, password)

	let userId: string
	if (existing) {
		userId = existing.id
		await services.userRepo.updateContabiliumSecret(userId, contabiliumEncrypted.ciphertext, contabiliumEncrypted.iv)
	} else {
		userId = crypto.randomUUID()
		const now = Date.now()
		const { customerId } = await services.billing.createCustomer({ userId, email })
		await services.userRepo.insert({
			id: userId, email, contabiliumClientId: email,
			contabiliumSecretEncrypted: contabiliumEncrypted.ciphertext, contabiliumSecretIv: contabiliumEncrypted.iv,
			country, credentialsStatus: "valid", subscriptionStatus: "trial",
			subscriptionExpiresAt: trialExpiry(now), billingCustomerId: customerId,
		})
	}

	const token = await signSession(services.jwtSecret, { sub: userId, email })
	const returnTo = new URL(request.url).searchParams.get("return_to") || "/dashboard"
	return redirect(returnTo, { headers: { "Set-Cookie": buildSessionCookie(token) } })
}

export default function Login() {
	const actionData = useActionData<typeof action>()
	const errors = actionData?.errors ?? {}
	const values = (actionData?.values as { email?: string; country?: string }) ?? {}

	return (
		<div className="min-h-screen flex items-center justify-center bg-[#0D0D0D] px-4">
			<Card className="w-full max-w-[400px] bg-[#1A1A1A] border-[#2A2A2A]">
				<CardContent className="pt-8 pb-6 px-8 space-y-6">
					<div className="space-y-1">
						<h1 className="text-2xl font-semibold text-white tracking-tight">MCP Contabilium</h1>
						<p className="text-sm text-[#7A7A7A]">Ingresá con tus credenciales de Contabilium</p>
					</div>

					<Form method="post" className="space-y-5">
						{"form" in errors && (
							<div className="rounded-md bg-red-950/30 border border-red-900/50 p-3 text-sm text-red-300">{errors.form}</div>
						)}

						<div className="space-y-4">
							<div className="space-y-1.5">
								<Label htmlFor="email" className="text-[#B0B0B0]">Email</Label>
								<Input id="email" type="email" name="email" required defaultValue={values.email ?? ""} placeholder="tu@email.com" className="bg-[#1A1A1A] border-[#2A2A2A] text-white placeholder:text-[#4A4A4A]" />
							</div>

							<div className="space-y-1.5">
								<Label htmlFor="password" className="text-[#B0B0B0]">Password</Label>
								<Input id="password" type="password" name="password" required placeholder="••••••••" className="bg-[#1A1A1A] border-[#2A2A2A] text-white placeholder:text-[#4A4A4A]" />
							</div>

							<div className="space-y-1.5">
								<Label htmlFor="country" className="text-[#B0B0B0]">País</Label>
								<select id="country" name="country" defaultValue={values.country ?? "ar"} className="w-full h-9 rounded-md border border-[#2A2A2A] bg-[#1A1A1A] text-white px-3 text-sm">
									<option value="ar">Argentina</option>
									<option value="cl">Chile</option>
									<option value="uy">Uruguay</option>
								</select>
							</div>
						</div>

						<label className="flex items-start gap-2 cursor-pointer">
							<input type="checkbox" name="terms" value="accepted" className="mt-0.5 rounded border-[#2A2A2A] bg-[#1A1A1A]" />
							<span className="text-xs text-[#7A7A7A] leading-relaxed">
								Acepto los{" "}
								<Link to="/terms" className="underline hover:text-white">Términos y Condiciones</Link>
								{" "}y la{" "}
								<Link to="/privacy" className="underline hover:text-white">Política de Privacidad</Link>
							</span>
						</label>
						{"terms" in errors && <p className="text-xs text-red-400">{errors.terms}</p>}

						<Button type="submit" className="w-full bg-white text-black hover:bg-gray-200 font-medium">
							Ingresar
						</Button>

						<p className="text-center text-xs text-[#4A4A4A]">7 días de prueba gratis</p>

						<div className="flex gap-2 items-start rounded-md bg-[#141414] border border-[#2A2A2A] p-3">
							<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 mt-0.5 shrink-0">
								<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
								<path d="m9 12 2 2 4-4" />
							</svg>
							<p className="text-xs text-[#7A7A7A] leading-relaxed">
								Tus credenciales se almacenan encriptadas (AES-256-GCM) y solo se usan para conectar con la API de Contabilium. Nunca las compartimos con terceros.
							</p>
						</div>
					</Form>
				</CardContent>
			</Card>
		</div>
	)
}
