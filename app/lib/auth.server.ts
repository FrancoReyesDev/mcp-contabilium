import { redirect } from "react-router"
import type { AppLoadContext } from "react-router"
import { readSessionToken, verifySession } from "../../workers/infra/jwt/index.js"
import type { User } from "../../workers/domain/index.js"
import { getServices } from "./context.server.js"

export const getOptionalUser = async (
	request: Request,
	context: AppLoadContext,
): Promise<User | null> => {
	const token = readSessionToken(request)
	if (!token) return null

	const services = await getServices(context)
	const payload = await verifySession(services.jwtSecret, token)
	if (!payload) return null

	return services.userRepo.findById(payload.sub)
}

export const requireUser = async (
	request: Request,
	context: AppLoadContext,
): Promise<User> => {
	const user = await getOptionalUser(request, context)
	if (!user) throw redirect("/login")
	return user
}
