import { Form, useActionData, useLoaderData } from "react-router"
import { z } from "zod"
import type { Route } from "./+types/dashboard.credentials"
import { requireUser } from "~/lib/auth.server"
import { getServices } from "~/lib/context.server"
import { parseFormData } from "~/lib/zod"
import { validateContabiliumCredentials } from "../../workers/infra/contabilium/index.js"
import { encryptSecret } from "../../workers/infra/crypto/index.js"

const CredentialsSchema = z.object({
	password: z.string().min(1),
})

export async function loader({ request, context }: Route.LoaderArgs) {
	const user = await requireUser(request, context)
	return {
		email: user.email,
		country: user.country,
		credentialsStatus: user.credentialsStatus,
	}
}

export async function action({ request, context }: Route.ActionArgs) {
	const user = await requireUser(request, context)
	const formData = await request.formData()
	const parsed = parseFormData(CredentialsSchema, formData)
	if (!parsed.ok) return { errors: parsed.errors }

	const validation = await validateContabiliumCredentials({
		clientId: user.email,
		clientSecret: parsed.data.password,
		country: user.country,
	})

	if (!validation.ok) {
		return {
			errors: {
				form:
					validation.reason === "invalid"
						? "La password es inválida en Contabilium"
						: "Error de red al validar",
			},
		}
	}

	const services = await getServices(context)
	const encrypted = await encryptSecret(services.masterKey, parsed.data.password)
	await services.userRepo.updateContabiliumSecret(
		user.id,
		encrypted.ciphertext,
		encrypted.iv,
	)

	return { success: true }
}

export default function DashboardCredentials() {
	const data = useLoaderData<typeof loader>()
	const actionData = useActionData<typeof action>()

	return (
		<div className="max-w-xl space-y-6">
			<div>
				<h1 className="text-2xl font-bold text-gray-900 dark:text-white">
					Credenciales de Contabilium
				</h1>
				<p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
					Si cambiaste tu password en Contabilium, actualizala acá.
				</p>
			</div>

			<div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
				<div className="mb-4 text-sm">
					<div className="text-gray-500 dark:text-gray-400">Email</div>
					<div className="font-mono text-gray-900 dark:text-white">{data.email}</div>
				</div>

				<Form method="post" className="space-y-4">
					{actionData && "errors" in actionData && actionData.errors && "form" in actionData.errors && (
						<div className="rounded bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-300">
							{actionData.errors.form}
						</div>
					)}
					{actionData && "success" in actionData && actionData.success && (
						<div className="rounded bg-green-50 dark:bg-green-900/20 p-3 text-sm text-green-700 dark:text-green-300">
							Credenciales actualizadas
						</div>
					)}

					<div>
						<label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
							Nueva password de Contabilium
						</label>
						<input
							type="password"
							name="password"
							required
							className="mt-1 block w-full rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm px-3 py-2"
						/>
					</div>

					<button
						type="submit"
						className="rounded bg-blue-600 text-white py-2 px-4 font-medium hover:bg-blue-700"
					>
						Actualizar
					</button>
				</Form>
			</div>
		</div>
	)
}
