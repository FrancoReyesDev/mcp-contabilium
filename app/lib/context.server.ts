import type { AppLoadContext } from "react-router"
import { createD1UserRepo } from "../../workers/infra/db/index.js"
import { createBillingProvider } from "../../workers/infra/billing/index.js"
import { importMasterKey } from "../../workers/infra/crypto/index.js"
import type { UserRepository } from "../../workers/domain/index.js"
import type { BillingProvider } from "../../workers/domain/index.js"

export type Services = {
	userRepo: UserRepository
	billing: BillingProvider
	masterKey: CryptoKey
	jwtSecret: string
}

type ContextWithServices = AppLoadContext & { _services?: Services }

export const getServices = async (context: AppLoadContext): Promise<Services> => {
	const ctx = context as ContextWithServices
	if (ctx._services) return ctx._services

	const env = context.cloudflare.env
	const services: Services = {
		userRepo: createD1UserRepo(env.DB),
		billing: createBillingProvider(env.BILLING_PROVIDER),
		masterKey: await importMasterKey(env.MASTER_ENCRYPTION_KEY),
		jwtSecret: env.JWT_SECRET,
	}

	ctx._services = services
	return services
}
