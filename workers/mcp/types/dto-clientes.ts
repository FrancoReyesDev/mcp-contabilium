export type Cliente = {
	Id: number
	RazonSocial: string
	NombreFantasia: string
	CondicionIva: string
	TipoDoc: string
	NroDoc: string
	Pais: string
	Provincia: string
	Ciudad: string
	Domicilio: string
	Telefono: string
	Email: string
	Codigo: string | null
	PisoDepto: string
	Cp: string
	Observaciones: string
	Personeria: string
	IdPais: number
	IdProvincia: number
	IdCiudad: number
	IdListaPrecio: number | null
	IdUsuarioAdicional: number | null
	Tags: string[] | null
}

export type DatosAfip = {
	ProvinciaNombre: string
	CiudadNombre: string | null
	Domicilio: string
	CodigoPostal: string
	RazonSocial: string
	Personeria: string
	CiudadId: string
	ProvinciaId: string
	PisoDto: string
	TipoDoc: string
	CategoriaImpositiva: string
	CategoriaMonotributo: string | null
	NroDoc: string
	Actividades: { Actividad: string; Codigo: number }[]
}
