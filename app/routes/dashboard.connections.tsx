import { Form, useLoaderData } from "react-router"
import type { Route } from "./+types/dashboard.connections"
import { requireUser } from "~/lib/auth.server"

export async function loader({ request, context }: Route.LoaderArgs) {
	const user = await requireUser(request, context)
	const { items } = await context.cloudflare.env.OAUTH_PROVIDER.listUserGrants(user.id)
	return { grants: items }
}

export async function action({ request, context }: Route.ActionArgs) {
	const user = await requireUser(request, context)
	const formData = await request.formData()
	const grantId = formData.get("grantId") as string
	if (grantId) {
		await context.cloudflare.env.OAUTH_PROVIDER.revokeGrant(grantId as string, user.id)
	}
	return null
}

export default function DashboardConnections() {
	const { grants } = useLoaderData<typeof loader>()

	return (
		<div className="max-w-xl space-y-6">
			<div>
				<h1 className="text-2xl font-bold text-gray-900 dark:text-white">
					Conexiones
				</h1>
				<p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
					Clientes MCP autorizados a acceder a tu cuenta de Contabilium.
				</p>
			</div>

			<div className="bg-white dark:bg-gray-800 rounded-lg shadow divide-y divide-gray-200 dark:divide-gray-700">
				{grants.length === 0 ? (
					<div className="p-6 text-sm text-gray-500 dark:text-gray-400">
						No hay conexiones activas. Agregá la URL del MCP en Claude para comenzar.
					</div>
				) : (
					grants.map((grant) => (
						<div key={grant.id} className="p-4 flex items-center justify-between">
							<div>
								<div className="text-sm font-medium text-gray-900 dark:text-white">
									{grant.metadata?.label || grant.clientId}
								</div>
								<div className="text-xs text-gray-500 dark:text-gray-400">
									Creado: {new Date(grant.createdAt * 1000).toLocaleDateString("es-AR")}
								</div>
							</div>
							<Form method="post">
								<input type="hidden" name="grantId" value={grant.id} />
								<button
									type="submit"
									className="text-sm text-red-600 hover:text-red-700 font-medium"
								>
									Revocar
								</button>
							</Form>
						</div>
					))
				)}
			</div>
		</div>
	)
}
