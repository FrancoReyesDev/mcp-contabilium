# MCP Contabilium

Conecta tu cuenta de Contabilium con ChatGPT, Claude o cualquier cliente MCP. Le pedís a la IA lo que necesitás y lo hace en tu cuenta: buscar un cliente, emitir una factura, ajustar el stock o cargar una orden de venta.

## Qué puede hacer

- **Clientes:** buscarlos, traer sus datos de AFIP, crearlos, editarlos y darlos de baja.
- **Comprobantes:** buscarlos, emitir facturas (también ya cobradas), cobrarlas y bajar el PDF.
- **Productos y precios:** buscarlos por nombre o código, crearlos, editarlos y consultar las listas de precio.
- **Stock:** por depósito o por SKU, ajustes, movimientos entre depósitos y las últimas novedades.
- **Órdenes de venta y de compra:** buscarlas, crear y cancelar órdenes de venta, facturarlas y enviar las ventas del e-commerce.
- **Proveedores y cobranzas.**

## Cómo conectarlo

1. En tu cliente (ChatGPT, Claude o cualquiera que soporte MCP), agregá este conector: `https://mcp-contabilium.fdreyes-dev.workers.dev/mcp`
2. Se abre una ventana: entrá con tu email y tu contraseña de Contabilium.
3. Ya le podés pedir cosas sobre tu cuenta.

## Tus datos

Tus credenciales se guardan cifradas (AES-256-GCM) y sólo se usan para hablar con la API de Contabilium en tu nombre.
