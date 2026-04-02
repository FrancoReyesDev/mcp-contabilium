# MCP Contabilium - Plan de implementacion

## Contexto
Crear un MCP server local (stdio) en TypeScript que envuelva la API REST de Contabilium. El objetivo inmediato es poder cargar compras desde Claude (Cowork). Empezamos con 6 sectores: Auth, Proveedores, Productos, Ordenes de Compra, Inventarios y Common (~30 endpoints). El resto se agrega despues.

## Lineamientos de codigo
- Clean code, arquitectura limpia simple
- Funciones puras
- Archivos de no mas de 200 lineas
- Barrel exports con index.ts
- ESM ("type": "module"), strict TypeScript
- Tab indentation
- Minimalista — sin over-engineering

## Stack
- `@modelcontextprotocol/sdk` — MCP server + stdio transport
- `zod` — validacion de parametros de tools
- Native `fetch` — HTTP client (Node 18+)
- `tsc` — build
- `tsx` — dev

## Arquitectura

```
src/
├── index.ts                    # Entry point: crea server, registra tools, conecta stdio
├── client/
│   ├── index.ts                # Barrel
│   ├── http.ts                 # HTTP client con auth, token cache, rate limit
│   ├── auth.ts                 # Lee config, obtiene/renueva token
│   ├── rate-limiter.ts         # Token bucket (25 req/10s AR, 15 req/10s CL/UY)
│   └── retry.ts                # Retry con backoff para operaciones importantes
├── tools/
│   ├── index.ts                # Barrel: registra todos los grupos de tools en el server
│   ├── config.ts               # Tool: set_credentials, get_credentials
│   ├── common.ts               # Tools: paises, provincias, ciudades, info, rubros, puntos venta, condiciones venta, monedas
│   ├── proveedores.ts          # Tools: obtener, crear, actualizar proveedor
│   ├── productos.ts            # Tools: search, get, getByCodigo, create, update, delete concepto
│   ├── ordenes-compra.ts       # Tools: search, get orden de compra
│   ├── inventarios.ts          # Tools: depositos, stockByDeposito, stockBySKU, modificarStock, movimientoInterno, novedades
│   └── helpers.ts              # Helpers compartidos para formatear respuestas
└── types/
    └── index.ts                # Tipos compartidos (Config, AuthToken, etc.)
```

## Auth (simple, archivo local)

- Archivo: `~/.config/mcp-contabilium/config.json`
- Estructura: `{ "clientId": "email", "clientSecret": "apiKey", "country": "ar" }`
- Tool `set_credentials` escribe este archivo
- Tool `get_credentials` lo lee (sin mostrar el secret completo)
- `auth.ts` lee el archivo, hace POST a `{base_url}/token`, cachea el token en memoria
- Renueva automaticamente cuando `expires_in` esta por vencer

## Base URLs por pais
- `ar` → `https://rest.contabilium.com`
- `cl` → `https://rest.contabilium.cl`
- `uy` → `https://rest.contabilium.com.uy`

## Rate Limiter (Token Bucket)

- Vive en memoria del proceso MCP (el proceso persiste mientras Claude este abierto)
- AR: 25 tokens, refill 25 cada 10s
- CL/UY: 15 tokens, refill 15 cada 10s
- Cada request consume 1 token
- Si no hay tokens, espera hasta que haya (no falla, espera)
- Implementacion: funcion pura que calcula tokens disponibles basado en timestamp

## Retry

- Retry con exponential backoff para POST/PUT (operaciones de escritura)
- Max 3 intentos
- Retry en: 429 (rate limit), 500, 502, 503, 504
- No retry en: 400, 401, 403, 404

## Tools a implementar (primera iteracion)

### Config (2 tools)
1. `set_credentials` — Guarda clientId, clientSecret, country en config.json
2. `get_credentials` — Muestra config actual (secret parcialmente oculto)

### Common (8 tools)
3. `get_paises` — Lista paises
4. `get_provincias` — Provincias por pais
5. `get_ciudades` — Ciudades por provincia
6. `get_info_usuario` — Info de la cuenta
7. `get_rubros` — Rubros (con opcion de incluir subrubros)
8. `get_puntos_venta` — Puntos de venta
9. `get_condiciones_venta` — Condiciones de venta
10. `get_monedas` — Monedas disponibles

### Proveedores (3 tools)
11. `get_proveedor` — Obtener por ID
12. `crear_proveedor` — Crear proveedor
13. `actualizar_proveedor` — Actualizar proveedor

### Productos (6 tools)
14. `buscar_productos` — Search con filtro y paginacion
15. `get_producto` — Por ID
16. `get_producto_por_codigo` — Por codigo/SKU
17. `crear_producto` — Crear producto/servicio
18. `actualizar_producto` — Actualizar
19. `eliminar_producto` — Eliminar

### Ordenes de Compra (2 tools)
20. `buscar_ordenes_compra` — Search por fecha
21. `get_orden_compra` — Por ID

### Inventarios (6 tools)
22. `get_depositos` — Lista depositos
23. `get_stock_por_deposito` — Stock de un deposito
24. `get_stock_por_sku` — Stock por codigo de producto
25. `modificar_stock` — Modificar cantidad
26. `movimiento_interno` — Mover stock entre depositos
27. `get_novedades_stock` — Novedades de stock desde timestamp

**Total: 27 tools**

## Config de MCP en Claude Desktop (despues de build)
```json
{
  "mcpServers": {
    "contabilium": {
      "command": "node",
      "args": ["/Users/alan/git/mcp-contabilium/build/index.js"]
    }
  }
}
```

## Verificacion
1. `npm run build` — compila sin errores
2. `npm run dev` — el server arranca y espera en stdio
3. Configurar en Claude Desktop, reiniciar, verificar que aparece "contabilium" en `/mcp`
4. Probar `set_credentials` con credenciales reales
5. Probar `get_info_usuario` para verificar auth funciona
6. Probar `buscar_ordenes_compra` con rango de fechas
