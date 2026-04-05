import { createD1UserRepo } from "../infra/db/index.js"
import { UnauthorizedError } from "./client/http.js"

export class CredentialsInvalidError extends Error {
	constructor(public readonly dashboardUrl: string) {
		super(`Contabilium credentials invalid. Update at ${dashboardUrl}`)
		this.name = "CredentialsInvalidError"
	}
}

export type GuardContext = {
	userId: string
	db: D1Database
	dashboardUrl: string
}

export const runWithCredentialGuard = async <T>(
	ctx: GuardContext,
	fn: () => Promise<T>,
): Promise<T> => {
	try {
		return await fn()
	} catch (err) {
		if (err instanceof UnauthorizedError) {
			const userRepo = createD1UserRepo(ctx.db)
			await userRepo.updateCredentialsStatus(ctx.userId, "invalid")
			throw new CredentialsInvalidError(ctx.dashboardUrl)
		}
		throw err
	}
}
