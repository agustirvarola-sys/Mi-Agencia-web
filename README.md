# Mi Agencia — landing

Página de presentación de **Mi Agencia**, la app de gestión para agencias de autos.
Está hecha con React 19 + TanStack Start y se publica como un Cloudflare Worker.

En vivo: https://miagencia-erp.higgsfield.app

## Correrla en tu compu

Necesitás [Bun](https://bun.sh).

```bash
cd app
bun install
bun run dev
```

Abrí la dirección que muestra la consola (por defecto http://localhost:3000).

Para generar la versión de producción: `bun run build`.

## Dónde está cada cosa

Todo el detalle está en [`app/README-MI-AGENCIA.md`](app/README-MI-AGENCIA.md).
Lo más usado:

- `app/src/site-config.ts`: link de descarga, versión, contacto y precios.
- `app/src/components/mi-agencia/`: las secciones de la página (apertura,
  "Un día en tu agencia", planes, descarga, detalles, preguntas y cierre).
- `app/public/assets/`: videos e imágenes (hechos con Higgsfield).
- `app/packages/`: librerías de la plataforma donde se armó el sitio; se instalan
  solas con `bun install`.
