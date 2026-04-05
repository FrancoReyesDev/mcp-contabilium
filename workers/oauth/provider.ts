import OAuthProvider from "@cloudflare/workers-oauth-provider"
import { ContabiliumMCP } from "../mcp/index.js"
import { authorizeHandler } from "./authorize-handler.js"

export const createOAuthProvider = () =>
	new OAuthProvider({
		apiRoute: "/mcp",
		apiHandler: ContabiliumMCP.serve("/mcp"),
		defaultHandler: authorizeHandler,
		authorizeEndpoint: "/authorize",
		tokenEndpoint: "/token",
		clientRegistrationEndpoint: "/register",
		scopesSupported: ["mcp"],
		accessTokenTTL: 60 * 60,
		refreshTokenTTL: 60 * 60 * 24 * 30,
	})
