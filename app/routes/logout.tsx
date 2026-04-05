import { redirect } from "react-router"
import type { Route } from "./+types/logout"
import { clearSessionCookie } from "../../workers/infra/jwt/index.js"

export async function action(_: Route.ActionArgs) {
	return redirect("/login", {
		headers: { "Set-Cookie": clearSessionCookie() },
	})
}

export async function loader(_: Route.LoaderArgs) {
	return redirect("/login", {
		headers: { "Set-Cookie": clearSessionCookie() },
	})
}
