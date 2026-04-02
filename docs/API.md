# Contabilium API - Referencia de endpoints

Base URLs:
- Argentina: `https://rest.contabilium.com`
- Chile: `https://rest.contabilium.cl`
- Uruguay: `https://rest.contabilium.com.uy`

Rate limits:
- Argentina: 25 req / 10s
- Chile y Uruguay: 15 req / 10s
- HTTP 429 al exceder, bloqueo por IP de ~1 minuto

## Autenticacion

### POST /token
Obtener bearer token.

Body (x-www-form-urlencoded):
- `grant_type`: `client_credentials`
- `client_id`: email de la cuenta
- `client_secret`: API key

Response:
```json
{
  "access_token": "eyJz93a...k4laUWw",
  "token_type": "Bearer",
  "expires_in": 86400
}
```

Todos los demas endpoints requieren header: `Authorization: Bearer {access_token}`

---

## Common

### GET /api/common/paises
Lista todos los paises.

### GET /api/common/provincias?idPais={id}
Provincias de un pais.

### GET /api/common/ciudades?idProvincia={id}
Ciudades de una provincia.

### GET /api/usuarios/obtenerinfo
Info de la cuenta autenticada. Devuelve razon social, CUIT, condicion IVA, domicilio, etc.

### GET /api/conceptos/rubros
Lista rubros. Con `?includeChilds=true` incluye subrubros.

### GET /api/puntosdeventa/search
Lista puntos de venta.

### GET /api/usuarios/condicionesVenta
Lista condiciones de venta configuradas.

### GET /api/monedas/search
Lista monedas disponibles con tipo de cambio.

---

## Clientes

### GET /api/clientes/search
Params: `pageSize` (0=50 default), `page`, `filtro` (busca por CUIT, razon social, nombre, apellido)

### GET /api/clientes/?id={id}
Obtener cliente por ID.

### GET /api/clientes/GetClientByDoc?tipoDoc={tipo}&nroDoc={nro}
Buscar cliente por documento. tipoDoc: DNI, CUIT, etc.

### GET /api/clientes/datosAfip?documento={cuit}
Consultar datos de AFIP por CUIT.

### POST /api/clientes
Crear cliente. Body JSON con datos del cliente.

### PUT /api/clientes?id={id}
Actualizar cliente.

### DELETE /api/clientes?id={id}
Eliminar cliente.

---

## Proveedores

### GET /api/proveedores/obtener?id={id}
Obtener proveedor por ID.

### POST /api/proveedores/crear
Crear proveedor. Body JSON.

### PUT /api/proveedores/actualizar
Actualizar proveedor. Body JSON.

---

## Productos y Servicios (Conceptos)

### GET /api/conceptos/search
Params: `pageSize` (0=50 default), `page`, `filtro` (busca por codigo, nombre, codigo de barras)

### GET /api/conceptos/?id={id}
Obtener producto por ID.

### GET /api/conceptos/getByCodigo?codigo={sku}
Obtener producto por codigo/SKU.

### GET /api/conceptos/getInfoForEcommerce?idIntegracion={id}&codigo={sku}
Info de producto para ecommerce (stock y precio segun integracion).

### POST /api/conceptos/
Crear producto/servicio. Body:
```json
{
  "Nombre": "PRODUCTO 3",
  "Codigo": "PROD2TESTAPI",
  "Precio": 1300.0,
  "Iva": 10.0,
  "CostoInterno": 500.0,
  "Estado": "A",
  "Tipo": "P",
  "IdRubro": "1"
}
```

### PUT /api/conceptos/?id={id}
Actualizar producto.

### DELETE /api/conceptos/?id={id}
Eliminar producto.

---

## Comprobantes

### GET /api/comprobantes/search
Params: `page`, `fechaDesde`, `fechaHasta`, `filtro`

### GET /api/comprobantes/?id={id}
Obtener comprobante por ID.

### POST /api/comprobantes/crear
Crear comprobante borrador. Body JSON con IdCliente, TipoFc, Items, etc.

### PUT /api/comprobantes/?id={id}
Actualizar comprobante.

### DELETE /api/comprobantes/?id={id}
Eliminar comprobante.

### POST /api/comprobantes/emitirFECobrada
Emitir factura electronica y cobrar en un solo paso. Body JSON.

Response:
```json
{
  "idComprobante": 83235921,
  "cae": "73310106064724",
  "numero": "0001-00024619",
  "url": "https://clientes.contabilium.com/public/factura?comprobante=..."
}
```

### GET /api/comprobantes/emitirFE?id={id}
Emitir factura electronica desde borrador.

### GET /api/comprobantes/obtenerPdf/?id={id}
Obtener PDF del comprobante.

### POST /api/comprobantes/cobrar
Cobrar un comprobante existente.

---

## Cobranzas

### GET /api/cobranzas?id={id}
Obtener cobranza por ID.

---

## Inventarios

### GET /api/inventarios/getDepositos
Lista depositos.

### GET /api/inventarios/getStockByDeposito?id={id}&page={page}&pageSize={size}
Stock de un deposito especifico.

### GET /api/inventarios/getStockBySKU?codigo={sku}
Stock de un producto en todos los depositos.

Response:
```json
{
  "Id": 10535931,
  "Codigo": "PROD1",
  "StockActual": 1050,
  "StockReservado": 41,
  "StockConReservas": 1009,
  "stock": [
    { "Id": 49858, "Codigo": "Primero", "StockActual": 1000 }
  ]
}
```

### POST /api/inventarios/modificarStock?id={idDeposito}&idConcepto={id}&cantidad={cant}
Modificar stock de un producto en un deposito.

### POST /api/inventarios/movimientoInterno?idDepositoOrigen={id}&idDepositoDestino={id}&codigo={sku}&cantidad={cant}
Mover stock entre depositos.

### GET /api/stock/Novedades?skip={n}&timestamp={fecha}
Novedades de stock desde una fecha.

---

## Listas de Precio

### GET /api/listasDePrecio/search
Lista todas las listas de precio.

### GET /api/listasDePrecio/getById?id={id}
Obtener lista de precio por ID. Params opcionales: `page`, `pageSize`.

---

## Ordenes de Venta

### GET /api/ordenesVenta/search
Params: `fechaDesde` (obligatorio), `fechaHasta` (obligatorio), `filtro`, `page`, `IDIntegracion`

### GET /api/ordenesVenta/?id={id}
Obtener orden de venta por ID.

### POST /api/ordenesVenta
Crear orden de venta. Body JSON con idCliente, items, etc.

### POST /api/ordenesVenta/Cancel?id={id}
Cancelar orden de venta.

### GET /api/ordenesventa/emitirFE?nro={nro}&idIntegracion={id}
Facturar una orden de venta.

### POST /notificador/ecommerce
Enviar venta desde ecommerce. Body JSON con Cliente, Items, IDIntegracion, etc.

---

## Ordenes de Compra

### GET /api/compras/ordenes/search
Params: `FechaDesde`, `FechaHasta`, `Filtro`, `Estado`

### GET /api/compras/ordenes/get?Id={id}
Obtener orden de compra por ID.
