import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import type { ApiClient } from "../types/index.js"
import type { PaginationStore } from "./pagination-store.js"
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
import { registerPaginacionTools } from "./paginacion.js"

export const registerAllTools = (server: McpServer, client: ApiClient, store: PaginationStore) => {
	registerCommonTools(server, client)
	registerClientesTools(server, client, store)
	registerProveedoresTools(server, client)
	registerProductosTools(server, client, store)
	registerComprobantesTools(server, client, store)
	registerCobranzasTools(server, client)
	registerInventariosTools(server, client, store)
	registerListasPrecioTools(server, client)
	registerOrdenesVentaTools(server, client)
	registerOrdenesCompraTools(server, client)
	registerPaginacionTools(server, client, store)
}
