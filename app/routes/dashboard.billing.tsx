import { Form, redirect, useLoaderData } from "react-router"
import type { Route } from "./+types/dashboard.billing"
import { requireUser } from "~/lib/auth.server"
import { getServices } from "~/lib/context.server"

export async function loader({ request, context }: Route.LoaderArgs) {
	const user = await requireUser(request, context)
	const services = await getServices(context)

	let checkoutUrl: string | null = null
	if (user.billingCustomerId && user.subscriptionStatus !== "active") {
		const result = await services.billing.startCheckout({
			userId: user.id,
			customerId: user.billingCustomerId,
		})
		checkoutUrl = result.checkoutUrl
	}

	return {
		subscriptionStatus: user.subscriptionStatus,
		subscriptionExpiresAt: user.subscriptionExpiresAt,
		checkoutUrl,
		provider: context.cloudflare.env.BILLING_PROVIDER,
	}
}

export async function action({ request, context }: Route.ActionArgs) {
	const url = new URL(request.url)
	if (url.searchParams.get("mock") !== "activate") {
		return null
	}
	const user = await requireUser(request, context)
	const services = await getServices(context)
	const newExpiry = Date.now() + 30 * 24 * 60 * 60 * 1000
	await services.userRepo.updateSubscription(user.id, "active", newExpiry)
	return redirect("/dashboard")
}

export default function DashboardBilling() {
	const data = useLoaderData<typeof loader>()
	const daysLeft = Math.max(
		0,
		Math.ceil((data.subscriptionExpiresAt - Date.now()) / (1000 * 60 * 60 * 24)),
	)

	return (
		<div className="max-w-xl space-y-6">
			<h1 className="text-2xl font-bold text-gray-900 dark:text-white">
				Suscripción
			</h1>

			<div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 space-y-4">
				<div>
					<div className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
						Estado
					</div>
					<div className="mt-1 text-lg font-medium text-gray-900 dark:text-white">
						{data.subscriptionStatus}
					</div>
					{data.subscriptionStatus === "trial" && (
						<div className="text-sm text-gray-500 dark:text-gray-400">
							{daysLeft} días restantes de trial
						</div>
					)}
				</div>

				<div>
					<div className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
						Provider
					</div>
					<div className="mt-1 text-sm font-mono text-gray-900 dark:text-white">
						{data.provider}
					</div>
				</div>

				{data.checkoutUrl && data.provider === "mock" && (
					<Form method="post" action="/dashboard/billing?mock=activate">
						<button
							type="submit"
							className="rounded bg-blue-600 text-white py-2 px-4 font-medium hover:bg-blue-700"
						>
							Activar suscripción (mock)
						</button>
						<p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
							Modo mock: hacé click para simular un pago exitoso.
						</p>
					</Form>
				)}
			</div>
		</div>
	)
}
