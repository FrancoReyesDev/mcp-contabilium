export type { AuthToken, PaginatedResponse, UsuarioInfo, Rubro, PuntoDeVenta, CondicionVenta, Moneda, IdNombre, IdNombreMin } from "./dto.js"
export type { Producto, Proveedor } from "./dto-productos.js"
export type { Deposito, StockItem, StockBySku } from "./dto-inventarios.js"
export type { OrdenCompraListItem, OrdenCompraDetalle, OrdenCompraItem } from "./dto-ordenes.js"
export type { Cliente, DatosAfip } from "./dto-clientes.js"
export type { ComprobanteListItem, FacturaEmitida } from "./dto-comprobantes.js"
export type { ListaPrecio } from "./dto-listas-precio.js"
export type { OrdenVentaListItem, OrdenVentaDetalle, OrdenVentaItem } from "./dto-ordenes-venta.js"

export type Country = "ar" | "cl" | "uy"

export type Config = {
	clientId: string
	clientSecret: string
	country: Country
	baseUrl: string
}

export type ApiClient = {
	get: <T = unknown>(path: string, params?: Record<string, string>) => Promise<T>
	post: <T = unknown>(path: string, body?: unknown, params?: Record<string, string>) => Promise<T>
	put: <T = unknown>(path: string, body?: unknown, params?: Record<string, string>) => Promise<T>
	del: <T = unknown>(path: string, params?: Record<string, string>) => Promise<T>
}

export const BASE_URLS: Record<Country, string> = {
	ar: "https://rest.contabilium.com",
	cl: "https://rest.contabilium.cl",
	uy: "https://rest.contabilium.com.uy",
}

export const RATE_LIMITS: Record<Country, { tokens: number; windowMs: number }> = {
	ar: { tokens: 25, windowMs: 10_000 },
	cl: { tokens: 15, windowMs: 10_000 },
	uy: { tokens: 15, windowMs: 10_000 },
}
