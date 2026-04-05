import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
	index("routes/home.tsx"),
	route("login", "routes/login.tsx"),
	route("logout", "routes/logout.tsx"),
	layout("routes/dashboard-layout.tsx", [
		route("dashboard", "routes/dashboard.home.tsx"),
		route("dashboard/credentials", "routes/dashboard.credentials.tsx"),
		route("dashboard/connections", "routes/dashboard.connections.tsx"),
		route("dashboard/billing", "routes/dashboard.billing.tsx"),
	]),
] satisfies RouteConfig;
