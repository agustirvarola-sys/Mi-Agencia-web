# Landing de Mi Agencia

Sitio en React 19 + TanStack Start (render en el servidor) que se publica como un
Cloudflare Worker. Todo el proyecto vive en esta carpeta (`app/`).

## Qué editar seguido

Todo está en **`src/site-config.ts`**:

- `DOWNLOAD_URL`: el link del instalador. Mientras esté vacío, el botón
  "Descargar para Windows" abre WhatsApp con "Hola! Quiero descargar Mi Agencia"
  y no se muestran versión ni peso.
- `APP_VERSION` y `APP_SIZE_MB`: se muestran debajo del botón cuando hay link.
- `CONTACT`: email y WhatsApp.
- `PRICING`: precios (USD), textos y límites de cada plan, y el tope de autos
  que usa el slider para recomendar plan.

Otros archivos útiles:

- `src/scroll-scrub-scenes.ts`: texto de la portada (título y bajada) y colores
  del film.
- `src/components/mi-agencia/inventory-journey.tsx`: la apertura completa. La
  portada queda quieta con las luces prendidas; con un toque de scroll corre el
  film entero, después el video de la transición y la app se arma alrededor de
  los autos. Al volver arriba se deshace y vuelve la portada. Tiempos y curvas,
  arriba del archivo.
- `src/components/mi-agencia/day-in-agency.tsx`: "Un día en tu agencia". Cinco
  momentos (hora, pantalla de la app, texto y foto de fondo) en `MOMENTS`;
  `HOLD` es cuánto dura cada uno. Arranca solo cuando la sección se ve, se pausa
  si salís o si tocás la app.
- `src/components/mi-agencia/plans.tsx` y `plans-canvas.tsx`: planes. Las losas
  suben solas al entrar y giran al cambiar mensual/anual (`FLIP`, `RISE`).
- `src/components/mi-agencia/gold-lines.tsx`: el box dorado que se dibuja
  alrededor de los títulos (`<GoldTitle>`).
- `src/components/mi-agencia/studio-light.tsx`: la luz que sigue al mouse sobre
  la piedra negra, de Planes a Preguntas.
- `src/components/mi-agencia/closing-film.tsx`: el cierre de cine antes del pie.
- `src/components/mi-agencia/demo-data.ts`: datos de ejemplo de la demo.
- `src/components/mi-agencia/film-boxes.ts`: posición de los boxes en el último
  frame del film y de los tres autos en el último frame del video de la
  transición (para que encajen en las miniaturas del inventario).
- `src/components/mi-agencia/site.css`: estilos.

## Medios

- `public/assets/world/film.mp4` y `film-mobile.mp4`: el film completo (desde que
  se prenden las luces hasta los tres boxes), con sus posters, y
  `final-frame.jpg` (último frame, para la versión estática).
- `public/assets/world/journey.mp4` y `journey-mobile.mp4`: video de la
  transición (los boxes se apagan y los autos quedan en columna). Se reproduce
  solo al terminar el film; después la app se arma alrededor en código.
- `public/assets/world/day-morning.jpg`, `day-noon.jpg`, `day-afternoon.jpg` y
  `day-night.jpg`: la agencia a cuatro horas del día (fondo de "Un día en tu
  agencia", ya desenfocadas).
- `public/assets/world/studio-panorama.jpg`: panorama del estudio para los
  reflejos de las losas de planes.
- `public/assets/world/stone.jpg`: piedra negra pulida de la luz de estudio.
- `public/assets/world/closing.mp4` y `closing-mobile.mp4`: el cierre, con
  `closing-poster.jpg` (primer cuadro) y `closing-final.jpg` (último cuadro,
  para reduced motion).
- `public/assets/cars/`: miniaturas recortadas de los autos del film.
- `public/assets/brand/`: favicon e íconos.
- `media-originales/` (solo en el zip): el video original y la portada.

## Correrlo y publicarlo en otro lado

Necesitás [Bun](https://bun.sh).

```bash
bun install
bun run dev        # local en http://localhost:3000 (o el puerto que indique)
bun run build      # genera dist/server (Worker) y dist/client (estáticos)
```

Para Cloudflare Workers: ajustá `wrangler.jsonc` (nombre del Worker) y publicá
con `npx wrangler deploy`. El sitio no usa base de datos ni claves.
