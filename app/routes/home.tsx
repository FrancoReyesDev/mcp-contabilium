import { Link, redirect } from "react-router"
import type { Route } from "./+types/home"
import { getOptionalUser } from "~/lib/auth.server"

export function meta(_: Route.MetaArgs) {
	return [
		{ title: "MCP Contabilium" },
		{ name: "description", content: "MCP server para Contabilium" },
	]
}

export async function loader({ request, context }: Route.LoaderArgs) {
	const user = await getOptionalUser(request, context)
	if (user) throw redirect("/dashboard")
	return null
}

export default function Home() {
	return (
		<div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
			<div className="max-w-2xl text-center space-y-6">
				<h1 className="text-4xl font-bold text-gray-900 dark:text-white">
					MCP Contabilium
				</h1>
				<p className="text-lg text-gray-600 dark:text-gray-400">
					Conectá Contabilium con tu agente AI. 51 herramientas para gestionar
					clientes, productos, comprobantes, órdenes y más.
				</p>
				<div>
					<Link
						to="/login"
						className="inline-block rounded bg-blue-600 text-white py-3 px-6 font-medium hover:bg-blue-700"
					>
						Ingresar
					</Link>
				</div>
				<p className="text-sm text-gray-500 dark:text-gray-500">
					7 días de prueba gratis. Suscripción mensual después.
				</p>
			</div>
		</div>
	)
}
