// Common
export type IdNombre = { ID: number; Nombre: string }
export type IdNombreMin = { Id: number; Nombre: string }

// Auth
export type AuthToken = {
	access_token: string
	token_type: string
	expires_in: number
}

// Usuario
export type UsuarioInfo = {
	IDUsuario: number
	IDUsuarioAdicional: number
	TipoUsuario: string
	RazonSocial: string
	CUIT: string
	CondicionIVA: string
	Email: string
	EmailDisplayFrom: string
	Theme: string
	Domicilio: string
	Pais: string
	IDProvincia: number
	IDCiudad: number
	Telefono: string
	IIBB: string
	Logo: string
	TemplateFc: string
	FechaInicio: string
	TieneFE: boolean
	SetupFinalizado: boolean
	IDUsuarioPadre: number | null
	TieneMultiEmpresa: boolean
	ModoQA: boolean
	IDPlan: number
	EmailAlerta: string
	Provincia: string
	Ciudad: string
	AgentePercepcionIVA: boolean
	AgentePercepcionIIBB: boolean
	AgenteRetencion: boolean
	PlanVigente: boolean
	UsaFechaFinPlan: boolean
	ApiKey: string
	ExentoIIBB: boolean
	UsaPrecioFinalConIVA: boolean
	FechaAlta: string
	EnvioAutomaticoComprobante: boolean
	EnvioAutomaticoRecibo: boolean
	IDJurisdiccion: string
	UsaPlanCorporativo: boolean
	ObservacionesFc: string
	ObservacionesRemito: string
	ObservacionesPresupuestos: string
	ObservacionesOrdenes: string
	PorcentajeDescuento: number
	MostrarBonificacionFc: boolean
	MostrarMenuML: boolean | null
	MostrarProductosEnRemito: boolean
	TieneDebitoAutomatico: boolean
	UsaDivNegocio: boolean
	EmailVerificado: boolean
}

// Rubros
export type Rubro = {
	Id: number
	Nombre: string
	SubRubros?: { Id: number; Nombre: string }[]
}

// Puntos de venta
export type PuntoDeVenta = {
	Id: number
	Nombre: string
	Activo: boolean
	Direccion: string | null
	IDProvincia: number
	IDCiudad: number
}

// Condiciones de venta
export type CondicionVenta = {
	ID: number
	Nombre: string
	FechaDeAlta: string
	Activa: boolean
	CobranzaAutomatica: boolean
	Banco: string
	Caja: string
	IdBanco: number | null
	IdCaja: number | null
	FormaDePago: string | null
	PorDefecto: boolean
	VisiblePOS: boolean
	Tipo: string
}

// Monedas
export type Moneda = {
	IDMoneda: number
	DescripcionMoneda: string
	CodigoMoneda: string
	UltimoTipoDeCambio: number
	EsMonedaPorDefecto: boolean
	Activa: boolean
}

// Paginated response wrapper
export type PaginatedResponse<T> = {
	Items: T[]
	TotalPage: number
	TotalItems: number
}
