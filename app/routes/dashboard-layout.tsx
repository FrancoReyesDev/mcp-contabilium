import { Form, Link, Outlet, useLoaderData } from "react-router"
import type { Route } from "./+types/dashboard-layout"
import { requireUser } from "~/lib/auth.server"

export async function loader({ request, context }: Route.LoaderArgs) {
	const user = await requireUser(request, context)
	return {
		user: {
			id: user.id,
			email: user.email,
			country: user.country,
			credentialsStatus: user.credentialsStatus,
			subscriptionStatus: user.subscriptionStatus,
			subscriptionExpiresAt: user.subscriptionExpiresAt,
		},
	}
}

export default function DashboardLayout() {
	const { user } = useLoaderData<typeof loader>()

	return (
		<div className="min-h-screen bg-gray-50 dark:bg-gray-900">
			<nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
				<div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
					<div className="flex items-center gap-6">
						<Link to="/dashboard" className="font-bold text-gray-900 dark:text-white">
							MCP Contabilium
						</Link>
						<div className="flex gap-4 text-sm">
							<Link to="/dashboard" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
								Inicio
							</Link>
							<Link to="/dashboard/connections" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
								Conexiones
							</Link>
							<Link to="/dashboard/credentials" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
								Credenciales
							</Link>
							<Link to="/dashboard/billing" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
								Suscripción
							</Link>
						</div>
					</div>
					<div className="flex items-center gap-3 text-sm">
						<span className="text-gray-600 dark:text-gray-400">{user.email}</span>
						<Form method="post" action="/logout">
							<button type="submit" className="text-gray-600 dark:text-gray-400 hover:text-red-600">
								Salir
							</button>
						</Form>
					</div>
				</div>
			</nav>

			{user.credentialsStatus === "invalid" && (
				<div className="bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800 px-4 py-3">
					<div className="max-w-5xl mx-auto text-sm text-red-700 dark:text-red-300">
						⚠️ Tus credenciales de Contabilium ya no son válidas.{" "}
						<Link to="/dashboard/credentials" className="underline font-medium">
							Actualizalas acá
						</Link>
					</div>
				</div>
			)}

			<main className="max-w-5xl mx-auto px-4 py-6">
				<Outlet />
			</main>
		</div>
	)
}
