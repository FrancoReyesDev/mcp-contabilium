import { Form, redirect, useActionData } from "react-router"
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

const LoginSchema = z.object({
	email: z.string().email(),
	password: z.string().min(1),
	country: z.enum(["ar", "cl", "uy"]).optional(),
})

export async function loader({ request, context }: Route.LoaderArgs) {
	const user = await getOptionalUser(request, context)
	if (user) throw redirect("/dashboard")
	return null
}

export async function action({ request, context }: Route.ActionArgs) {
	const formData = await request.formData()
	const parsed = parseFormData(LoginSchema, formData)
	if (!parsed.ok) {
		return { errors: parsed.errors, values: Object.fromEntries(formData) }
	}

	const { email, password, country: formCountry } = parsed.data
	const services = await getServices(context)
	const defaultCountry = (context.cloudflare.env.CONTABILIUM_COUNTRY || "ar") as Country
	const country = formCountry ?? defaultCountry

	const validation = await validateContabiliumCredentials({
		clientId: email,
		clientSecret: password,
		country,
	})
	if (!validation.ok) {
		return {
			errors: {
				form:
					validation.reason === "invalid"
						? "Las credenciales de Contabilium son inválidas"
						: "Error de red al validar las credenciales",
			},
			values: { email, country },
		}
	}

	const existing = await services.userRepo.findByEmail(email)
	const contabiliumEncrypted = await encryptSecret(services.masterKey, password)

	let userId: string
	if (existing) {
		userId = existing.id
		await services.userRepo.updateContabiliumSecret(
			userId,
			contabiliumEncrypted.ciphertext,
			contabiliumEncrypted.iv,
		)
	} else {
		userId = crypto.randomUUID()
		const now = Date.now()
		const { customerId } = await services.billing.createCustomer({ userId, email })
		await services.userRepo.insert({
			id: userId,
			email,
			contabiliumClientId: email,
			contabiliumSecretEncrypted: contabiliumEncrypted.ciphertext,
			contabiliumSecretIv: contabiliumEncrypted.iv,
			country,
			credentialsStatus: "valid",
			subscriptionStatus: "trial",
			subscriptionExpiresAt: trialExpiry(now),
			billingCustomerId: customerId,
		})
	}

	const token = await signSession(services.jwtSecret, { sub: userId, email })
	const returnTo = new URL(request.url).searchParams.get("return_to") || "/dashboard"
	return redirect(returnTo, {
		headers: { "Set-Cookie": buildSessionCookie(token) },
	})
}

export default function Login() {
	const actionData = useActionData<typeof action>()
	const errors = actionData?.errors ?? {}
	const values = (actionData?.values as { email?: string; country?: string }) ?? {}

	return (
		<div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
			<div className="max-w-md w-full space-y-6 bg-white dark:bg-gray-800 p-8 rounded-lg shadow">
				<div>
					<h1 className="text-2xl font-bold text-gray-900 dark:text-white">
						MCP Contabilium
					</h1>
					<p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
						Ingresá con tus credenciales de Contabilium. Si es tu primera vez,
						crearemos tu cuenta automáticamente.
					</p>
				</div>

				<Form method="post" className="space-y-4">
					{"form" in errors && (
						<div className="rounded bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-300">
							{errors.form}
						</div>
					)}

					<div>
						<label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
							Email de Contabilium
						</label>
						<input
							type="email"
							name="email"
							required
							defaultValue={values.email ?? ""}
							className="mt-1 block w-full rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm px-3 py-2"
						/>
						{errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
							Password de Contabilium
						</label>
						<input
							type="password"
							name="password"
							required
							className="mt-1 block w-full rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm px-3 py-2"
						/>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
							País
						</label>
						<select
							name="country"
							defaultValue={values.country ?? "ar"}
							className="mt-1 block w-full rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm px-3 py-2"
						>
							<option value="ar">Argentina</option>
							<option value="cl">Chile</option>
							<option value="uy">Uruguay</option>
						</select>
					</div>

					<button
						type="submit"
						className="w-full rounded bg-blue-600 text-white py-2 px-4 font-medium hover:bg-blue-700"
					>
						Ingresar
					</button>
				</Form>
			</div>
		</div>
	)
}
