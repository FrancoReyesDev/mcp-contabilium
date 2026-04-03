export type Producto = {
	Id: number
	Nombre: string
	Codigo: string
	CodigoOem: string
	CodigoBarras: string
	CodigoProveedor: string
	Descripcion: string
	Precio: number
	PrecioFinal: number
	SincronizaStock: boolean
	PrecioAutomatico: number | null
	SincronizaPrecio: boolean
	Iva: number
	Rentabilidad: number
	CostoInterno: number
	Stock: number
	StockMinimo: number
	StockInventario: number
	IDProveedor: number | null
	Observaciones: string
	Estado: string
	Tipo: string
	IdRubro: string
	IdSubrubro: string
	Foto: string | null
	AplicaRG5329: boolean
	IDMoneda: number
	ListasDePrecio: unknown[] | null
	Items: unknown[] | null
}

export type Proveedor = {
	Id?: number
	RazonSocial: string
	CUIT?: string
	Domicilio?: string
	Telefono?: string
	Email?: string
	IdProvincia?: number
	IdCiudad?: number
}
