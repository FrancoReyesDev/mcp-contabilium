import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import type { ApiClient } from "../types/index.js"
import { registerCommonTools } from "./common.js"
import { registerClientesTools } from "./clientes.js"
import { registerProveedoresTools } from "./proveedores.js"
import { registerProductosTools } from "./productos.js"
import { registerComprobantesTools } from "./comprobantes.js"
import { registerCobranzasTools } from "./cobranzas.js"
import { registerInventariosTools } from "./inventarios.js"
import { registerListasPrecioTools } from "./listas-precio.js"
import { registerOrdenesVentaTools } from "./ordenes-venta.js"
import { registerOrdenesCompraTools } from "./ordenes-compra.js"

export const registerAllTools = (server: McpServer, client: ApiClient) => {
	registerCommonTools(server, client)
	registerClientesTools(server, client)
	registerProveedoresTools(server, client)
	registerProductosTools(server, client)
	registerComprobantesTools(server, client)
	registerCobranzasTools(server, client)
	registerInventariosTools(server, client)
	registerListasPrecioTools(server, client)
	registerOrdenesVentaTools(server, client)
	registerOrdenesCompraTools(server, client)
}
