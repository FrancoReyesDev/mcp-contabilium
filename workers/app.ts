import { createOAuthProvider } from "./oauth/index.js"

export { ContabiliumMCP } from "./mcp/index.js"

declare module "react-router" {
	export interface AppLoadContext {
		cloudflare: {
			env: Env
			ctx: ExecutionContext
		}
	}
}

export default createOAuthProvider()
