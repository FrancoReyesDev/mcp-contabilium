export type Deposito = {
	Id: number
	Nombre: string
	Activo: boolean
	Direccion: string
	IDProvincia: number
	IDCiudad: number
}

export type StockItem = {
	Id: number
	Codigo: string
	StockActual: number
	StockReservado: number
	StockConReservas: number
}

export type StockBySku = {
	Id: number
	Codigo: string
	StockActual: number
	StockReservado: number
	StockConReservas: number
	stock: StockItem[]
}
