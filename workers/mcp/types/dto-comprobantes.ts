export type ComprobanteListItem = {
	Id: number
	IdComprobanteAsociado: number
	IdUsuarioAdicional: number
	IdCliente: number
	RazonSocial: string
	FechaAlta: string
	FechaEmision: string
	FechaServDesde: string | null
	FechaServHasta: string | null
	Numero: string
	TipoFc: string
	Modo: string
	Cae: string | null
	ImporteTotalNeto: string
	ImporteTotalBruto: string
	Saldo: string
	PuntoVenta: number
	Inventario: number
	CondicionVenta: string
	FechaVencimiento: string
	Items: unknown[] | null
	Tributos: unknown[] | null
	Observaciones: string
	Canal: string
	TipoConcepto: number
	Pagos: unknown[] | null
	Descuento: unknown | null
	Recargo: unknown | null
	IDIntegracion: number | null
	Origen: string
	IDVentaIntegracion: string
	IDCondicionVenta: number | null
	IDTurno: number | null
	IDMoneda: number
	TipoDeCambio: number
	PercepcionIIBB: unknown | null
	IDJurisdiccion: number | null
	RefExterna: string
	fceMiPYME: boolean
	IDVendedor: number
	IDComprobanteDevolucion: number | null
}

export type FacturaEmitida = {
	idComprobante: number
	cae: string
	numero: string
	url: string
}
