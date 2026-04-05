import type { BillingProvider } from "../../domain/billing-port.js"
import { createMockBillingProvider } from "./mock-provider.js"

export const createBillingProvider = (providerName: string): BillingProvider => {
	if (providerName === "mercadopago") {
		throw new Error("Mercado Pago provider not implemented yet")
	}
	return createMockBillingProvider()
}

export { createMockBillingProvider } from "./mock-provider.js"
