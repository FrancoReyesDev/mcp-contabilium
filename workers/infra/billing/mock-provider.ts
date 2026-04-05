import type { BillingProvider, WebhookEvent } from "../../domain/billing-port.js"

export const createMockBillingProvider = (): BillingProvider => ({
	async createCustomer({ userId }) {
		return { customerId: `mock_${userId}` }
	},

	async startCheckout({ userId }) {
		return { checkoutUrl: `/dashboard/billing/mock-success?userId=${userId}` }
	},

	async verifyWebhook(request): Promise<WebhookEvent | null> {
		try {
			const body = await request.json() as { type?: string; userId?: string }
			if (!body.type || !body.userId) return null
			if (body.type === "subscription.activated" || body.type === "subscription.cancelled") {
				return { type: body.type, userId: body.userId }
			}
			return null
		} catch {
			return null
		}
	},
})
