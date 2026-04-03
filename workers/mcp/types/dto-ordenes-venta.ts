export type OrdenVentaListItem = {
	Id: number
	Numero: string
	Fecha: string
	FechaEntrega: string
	Total: string
	TotalNeto: string
	Cliente: string
	Estado: string
	Moneda: string
	IDIntegracion: number | null
}

export type OrdenVentaDetalle = {
	Id: number
	IdCliente: number
	Cliente: string
	FechaCreacion: string
	Numero: string
	Estado: string
	Moneda: string
	Total: string
	TotalNeto: string
	Observaciones: string
	IDIntegracion: number | null
	Items: OrdenVentaItem[]
}

export type OrdenVentaItem = {
	Id: number
	IdConcepto: number | null
	Cantidad: number
	Concepto: string
	PrecioUnitario: number
	Iva: number
	Bonificacion: number
	IDMoneda: number
	Codigo: string
	Tipo: string
}
