import { useState } from "react"
import { Link, useLoaderData } from "react-router"
import type { Route } from "./+types/dashboard.home"
import { requireUser } from "~/lib/auth.server"

export async function loader({ request, context }: Route.LoaderArgs) {
	const user = await requireUser(request, context)
	const origin = new URL(request.url).origin
	return {
		mcpUrl: `${origin}/mcp`,
		subscriptionStatus: user.subscriptionStatus,
		subscriptionExpiresAt: user.subscriptionExpiresAt,
		credentialsStatus: user.credentialsStatus,
	}
}

export default function DashboardHome() {
	const data = useLoaderData<typeof loader>()
	const [copied, setCopied] = useState(false)

	const copy = (text: string) => {
		navigator.clipboard.writeText(text)
		setCopied(true)
		setTimeout(() => setCopied(false), 1500)
	}

	const daysLeft = Math.max(
		0,
		Math.ceil((data.subscriptionExpiresAt - Date.now()) / (1000 * 60 * 60 * 24)),
	)

	return (
		<div className="space-y-6">
			<h1 className="text-2xl font-bold text-gray-900 dark:text-white">
				Tu MCP Server
			</h1>

			<div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 space-y-4">
				<div>
					<label className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
						URL del MCP
					</label>
					<div className="mt-1 flex items-center gap-2">
						<code className="flex-1 text-sm bg-gray-100 dark:bg-gray-900 px-3 py-2 rounded font-mono break-all">
							{data.mcpUrl}
						</code>
						<button
							type="button"
							onClick={() => copy(data.mcpUrl)}
							className="px-3 py-2 text-sm bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300"
						>
							{copied ? "✓" : "Copiar"}
						</button>
					</div>
					<p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
						Agregá esta URL en Claude.ai, Claude Desktop, Claude Code o cualquier cliente MCP.
						Al conectar, se abrirá una ventana para autorizar el acceso.
					</p>
				</div>
			</div>

			<div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
				<h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
					Estado de la suscripción
				</h2>
				<div className="flex items-center gap-3">
					<span
						className={`inline-block px-2 py-1 text-xs rounded ${
							data.subscriptionStatus === "active"
								? "bg-green-100 text-green-700"
								: data.subscriptionStatus === "trial"
									? "bg-blue-100 text-blue-700"
									: "bg-red-100 text-red-700"
						}`}
					>
						{data.subscriptionStatus}
					</span>
					{data.subscriptionStatus === "trial" && (
						<span className="text-sm text-gray-600 dark:text-gray-400">
							{daysLeft} días restantes de trial
						</span>
					)}
				</div>
				<div className="mt-3 flex gap-4">
					<Link
						to="/dashboard/billing"
						className="text-sm text-blue-600 hover:underline"
					>
						Gestionar suscripción →
					</Link>
					<Link
						to="/dashboard/connections"
						className="text-sm text-blue-600 hover:underline"
					>
						Ver conexiones →
					</Link>
				</div>
			</div>
		</div>
	)
}
