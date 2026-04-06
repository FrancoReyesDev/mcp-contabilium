import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
	index("routes/home.tsx"),
	route("login", "routes/login.tsx"),
	route("logout", "routes/logout.tsx"),
	route("dashboard", "routes/dashboard.tsx"),
	route("terms", "routes/terms.tsx"),
	route("privacy", "routes/privacy.tsx"),
] satisfies RouteConfig;
