export type WebhookEvent =
	| { type: "subscription.activated"; userId: string }
	| { type: "subscription.cancelled"; userId: string }

export interface BillingProvider {
	createCustomer(input: {
		userId: string
		email: string
	}): Promise<{ customerId: string }>

	startCheckout(input: {
		userId: string
		customerId: string
	}): Promise<{ checkoutUrl: string }>

	verifyWebhook(request: Request): Promise<WebhookEvent | null>
}
