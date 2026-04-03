# MCP Contabilium

## Vision

SaaS MCP server que permite a agentes AI interactuar con Contabilium (sistema de gestion contable argentino). Los usuarios configuran sus credenciales via dashboard, pagan suscripcion mensual (Mercado Pago), y reciben una URL + password para conectar el MCP a Claude Desktop/Code.

## Flujo futuro

1. Dashboard → login con credenciales de Contabilium → valida token
2. Paywall (Mercado Pago) → suscripcion mensual
3. Pago exitoso → genera MCP URL + password (validez 1 mes)
4. Usuario configura en Claude Desktop/Code con esa URL + password
5. MCP server valida password → verifica suscripcion activa → proxy a Contabilium
6. Si suscripcion expirada → error con redirect al dashboard para renovar

## Estado actual (Phase 1)

MCP server funcional deployado en Cloudflare Workers con credenciales via env vars. Sin auth, sin paywall — para desarrollo y testing.

- **URL**: `https://mcp-contabilium.fdreyes-dev.workers.dev/mcp`
- **Infraestructura**: Cloudflare Workers + Durable Objects (McpAgent)
- **Transporte**: Streamable HTTP
- **51 tools** cubriendo toda la API de Contabilium

## Stack

- `agents` (Cloudflare Agents SDK) — McpAgent + Durable Objects
- `@modelcontextprotocol/sdk` — MCP server protocol
- `zod` — validacion de input de tools
- React Router + Cloudflare — dashboard futuro (ya scaffolded)
- Vite + `@cloudflare/vite-plugin` — build

## Arquitectura

```
workers/
├── app.ts                    # Worker entry: routea /mcp al DO, el resto a React Router
└── mcp/
    ├── index.ts              # ContabiliumMCP (McpAgent DO) + usage guide resource
    ├── client/
    │   ├── index.ts          # Barrel
    │   ├── auth.ts           # Token acquisition + cache (24h, auto-renewal)
    │   ├── http.ts           # ApiClient (get/post/put/del) con rate limiter
    │   └── rate-limiter.ts   # Token bucket (wait + 30s timeout)
    ├── tools/
    │   ├── index.ts          # Barrel: registerAllTools(server, client, store)
    │   ├── helpers.ts        # Response formatting (text, json, paginated, error)
    │   ├── pagination-store.ts  # State para siguiente_pagina
    │   ├── paginacion.ts     # Pipeline tool: siguiente_pagina
    │   ├── common.ts         # 8 tools
    │   ├── clientes.ts       # 7 tools
    │   ├── proveedores.ts    # 3 tools
    │   ├── productos.ts      # 7 tools
    │   ├── comprobantes.ts   # 9 tools
    │   ├── cobranzas.ts      # 1 tool
    │   ├── inventarios.ts    # 6 tools
    │   ├── listas-precio.ts  # 2 tools
    │   ├── ordenes-venta.ts  # 6 tools
    │   └── ordenes-compra.ts # 2 tools
    └── types/
        ├── index.ts          # Barrel + Config, ApiClient, Country, BASE_URLS, RATE_LIMITS
        ├── dto.ts            # Common DTOs (auth, usuario, rubros, monedas, etc.)
        ├── dto-clientes.ts
        ├── dto-comprobantes.ts
        ├── dto-inventarios.ts
        ├── dto-listas-precio.ts
        ├── dto-ordenes.ts
        ├── dto-ordenes-venta.ts
        └── dto-productos.ts
app/                          # React Router app (dashboard futuro)
docs/
├── API.md                    # Referencia completa de la API de Contabilium
├── PLAN.md                   # Este archivo
└── postman-collection.json   # Coleccion Postman original
```

## Decisiones de diseno

### Tools primitivas vs pipelines

Las tools que wrappean la API son **primitivas puras**: todos los parametros son configurables, sin defaults forzados, sin inferencia. La inteligencia (defaults, paginacion automatica, workflows) va en tools de pipeline separadas.

### Paginacion

- Endpoints de search devuelven `{ Items, TotalPage, TotalItems }`
- Las respuestas incluyen metadata: `page X of Y, Z total`
- `siguiente_pagina` tool mantiene contexto de la ultima busqueda en memoria del DO
- El state depende de la persistencia de sesion MCP (header `mcp-session-id`)

### Rate limiting

- Token bucket en memoria del DO: AR 25 req/10s, CL/UY 15 req/10s
- Comportamiento: wait + timeout (30s). El request espera a tener un token, no falla
- Cada usuario futuro tendra su propia instancia de rate limiter (un DO por usuario)

### Auth de Contabilium

- `POST /token` con `client_credentials` → `access_token` valido 24h
- No hay refresh token — se re-autentica con las mismas credenciales
- Token cacheado en memoria del DO, renovacion automatica 60s antes de expirar

### Durable Objects

- `ContabiliumMCP.serve("/mcp")` crea un DO por sesion MCP (ID aleatorio via `newUniqueId()`)
- Futuro: interceptar request → extraer userId del API key → `idFromName(userId)` para persistir estado por usuario
- El DO mantiene: token cache, rate limiter, pagination state

### MCP Resource

- `contabilium://usage-guide` — guia para el agente con reglas de paginacion, rate limits, categorias de tools

## Tools (51 total)

### Common (8)
| Tool | Endpoint | Tipo |
|------|----------|------|
| get_paises | GET /api/common/paises | read |
| get_provincias | GET /api/common/provincias | read |
| get_ciudades | GET /api/common/ciudades | read |
| get_info_usuario | GET /api/usuarios/obtenerinfo | read |
| get_rubros | GET /api/conceptos/rubros | read |
| get_puntos_venta | GET /api/puntosdeventa/search | read |
| get_condiciones_venta | GET /api/usuarios/condicionesVenta | read |
| get_monedas | GET /api/monedas/search | read |

### Clientes (7)
| Tool | Endpoint | Tipo |
|------|----------|------|
| buscar_clientes | GET /api/clientes/search | read, paginated |
| get_cliente | GET /api/clientes/?id= | read |
| get_cliente_por_documento | GET /api/clientes/GetClientByDoc | read |
| get_datos_afip | GET /api/clientes/datosAfip | read |
| crear_cliente | POST /api/clientes | write |
| actualizar_cliente | PUT /api/clientes?id= | write |
| eliminar_cliente | DELETE /api/clientes?id= | destructive |

### Proveedores (3)
| Tool | Endpoint | Tipo |
|------|----------|------|
| get_proveedor | GET /api/proveedores/obtener | read |
| crear_proveedor | POST /api/proveedores/crear | write |
| actualizar_proveedor | PUT /api/proveedores/actualizar | write |

### Productos (7)
| Tool | Endpoint | Tipo |
|------|----------|------|
| buscar_productos | GET /api/conceptos/search | read, paginated |
| get_producto | GET /api/conceptos/?id= | read |
| get_producto_por_codigo | GET /api/conceptos/getByCodigo | read |
| get_producto_ecommerce | GET /api/conceptos/getInfoForEcommerce | read |
| crear_producto | POST /api/conceptos/ | write |
| actualizar_producto | PUT /api/conceptos/?id= | write |
| eliminar_producto | DELETE /api/conceptos/?id= | destructive |

### Comprobantes (9)
| Tool | Endpoint | Tipo |
|------|----------|------|
| buscar_comprobantes | GET /api/comprobantes/search | read, paginated |
| get_comprobante | GET /api/comprobantes/?id= | read |
| crear_comprobante | POST /api/comprobantes/crear | write |
| actualizar_comprobante | PUT /api/comprobantes/?id= | write |
| eliminar_comprobante | DELETE /api/comprobantes/?id= | destructive |
| emitir_factura_cobrada | POST /api/comprobantes/emitirFECobrada | write |
| emitir_factura | GET /api/comprobantes/emitirFE?id= | write |
| obtener_pdf_comprobante | GET /api/comprobantes/obtenerPdf/?id= | read |
| cobrar_comprobante | POST /api/comprobantes/cobrar | write |

### Cobranzas (1)
| Tool | Endpoint | Tipo |
|------|----------|------|
| get_cobranza | GET /api/cobranzas?id= | read |

### Inventarios (6)
| Tool | Endpoint | Tipo |
|------|----------|------|
| get_depositos | GET /api/inventarios/getDepositos | read |
| get_stock_por_deposito | GET /api/inventarios/getStockByDeposito | read, paginated |
| get_stock_por_sku | GET /api/inventarios/getStockBySKU | read |
| modificar_stock | POST /api/inventarios/modificarStock | write |
| movimiento_interno | POST /api/inventarios/movimientoInterno | write |
| get_novedades_stock | GET /api/stock/Novedades | read |

### Listas de Precio (2)
| Tool | Endpoint | Tipo |
|------|----------|------|
| buscar_listas_precio | GET /api/listasDePrecio/search | read |
| get_lista_precio | GET /api/listasDePrecio/getById | read |

### Ordenes de Venta (6)
| Tool | Endpoint | Tipo |
|------|----------|------|
| buscar_ordenes_venta | GET /api/ordenesVenta/search | read |
| get_orden_venta | GET /api/ordenesVenta/?id= | read |
| crear_orden_venta | POST /api/ordenesVenta | write |
| cancelar_orden_venta | POST /api/ordenesVenta/Cancel?id= | destructive |
| emitir_factura_orden_venta | GET /api/ordenesventa/emitirFE | write |
| enviar_venta_ecommerce | POST /notificador/ecommerce | write |

### Ordenes de Compra (2)
| Tool | Endpoint | Tipo |
|------|----------|------|
| buscar_ordenes_compra | GET /api/compras/ordenes/search | read |
| get_orden_compra | GET /api/compras/ordenes/get?Id= | read |

### Pipeline (1)
| Tool | Descripcion | Tipo |
|------|-------------|------|
| siguiente_pagina | Obtiene la siguiente pagina de la ultima busqueda paginada | read |

## Pendiente

### Corto plazo
- Retry con exponential backoff (429, 5xx)
- Investigar persistencia nativa de estado en el MCP/DO
- Tools compuestas (workflows que ahorran tokens al agente)

### Dashboard + Paywall
- Dashboard en React Router (ya scaffolded en `app/`)
- Login con credenciales de Contabilium → valida token
- Integracion Mercado Pago para suscripcion mensual
- D1 para usuarios: email, suscripcion, credenciales, MCP password, expiry
- Auth middleware en el MCP: valida password → verifica suscripcion

### Multi-usuario
- DO por usuario via `idFromName(userId)` en vez de session ID random
- Cada DO mantiene su propio token cache, rate limiter, pagination state
- API key lookup desde D1 en el worker antes de routear al DO
