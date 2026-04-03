export type OrdenCompraListItem = {
	ID: number
	IDPersona: number
	Fecha: string
	FechaEntrega: string
	Total: string
	Proveedor: string
	Area: string
	Solicitante: string
	Moneda: string
	NumeroOrden: string
	Estado: string
	TotalNeto: string
	TipoDocumento: string
	NroDocumento: string
}

export type OrdenCompraItem = {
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
	IdRubro: number
	IdSubRubro: number
}

export type OrdenCompraDetalle = {
	ID: number
	IDProveedor: number
	Comprador: string
	FechaCreacion: string
	Solicitante: string
	Area: string
	NumeroOrden: string
	Estado: string
	Moneda: string
	Total: string
	TotalNeto: string
	Observaciones: string
	Items: OrdenCompraItem[]
}
