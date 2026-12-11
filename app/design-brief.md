# Mi Agencia · landing (design brief)

**Design read:** dueños y vendedores de agencias de autos que hoy llevan el negocio en cuadernos y planillas; registro sobrio, profesional y de alta gama, como un comercial de autos filmado en estudio.

**Concept spine:** "el box de estacionamiento". La cámara recorre un auto en un estudio negro hasta que los boxes del piso se vuelven las filas del inventario. Cada sección después del film es una pieza del mismo estudio: vidrio ahumado, aluminio negro cepillado y piedra negra.

**Delivery tier:** spectacle (film scroll-scrub + segundo beat 3D real en planes con react-three-fiber + cursor custom: anillo fino dorado).

**Locked palette (colores oficiales del cliente, anulan la prohibición de paleta):**
- Fondo #050505 a #0A0A0A, luz difusa diagonal #1A1A1A a #383A3A, grano de film sutil.
- Acento único #FFC53D (CTA principal, bordes finos, highlights).
- Panel #303030 · texto #F5F2EE · secundario #8A8A8A.
- Estados de la app: verde "Disponible" #3FCF7A sobre #12301F, rojo de gastos #F2555A (solo dentro de la ventana de la app, como en las capturas).
- Defensa: es la marca existente de la app (amarillo sobre negro), no una elección por gusto.

**Locked type:** Plus Jakarta Sans (sans geométrica bold, la misma familia que la app) + JetBrains Mono para precios, patentes, códigos y fechas.

Animation mode: animated-website

**Journey shape:** single-shot (un único film de 15 s; se divide en 4 tramos consecutivos del mismo plano para que cada capítulo tenga su banda, sin costuras porque cada tramo empieza en el frame siguiente al anterior).

**Journey (capítulos sobre el film):**
1. "Tu agencia, en un solo lugar." (se enciende la tira de luz, primer plano del guardabarros y el faro). Stock, ventas, gastos y clientes, sin cuadernos ni planillas. CTA: Descargar para Windows + Probala acá.
2. "Cada auto, con su ficha." (travelling por el lateral). Precio, días en stock, papeles y gastos de cada unidad. Línea mono: V014 · 43 días en stock · precio.
3. "Los números, claros." (sube y orbita a trasera tres cuartos). Ganancia real, ventas por mes y en qué se va la plata.
4. "Todo tu stock, a la vista." (aparecen los boxes, la cámara sube a la cenital). El último tramo termina en la vista cenital y la sostiene, para que la transición en código arranque del mismo frame.

**World grammar:** estudio negro mate, piso de piedra negra pulida, una tira de luz cálida (#FFC53D contenido) y relleno neutro; sedán grafito sin marca; 35 mm anamórfico, grano sutil, exposición fija, sin cortes ni texto.

**Mobile framing:** el film va centrado: una banda 16:9 a 160vw de ancho (recorte lateral simétrico) que deja los tres boxes completos a la vista; el copy va abajo sobre negro. Encodes móviles más livianos.

**Delivery budget:** ≤32 MiB desktop, ≤16 MiB mobile.

**Section plan (una familia por sección, sin repetir):**
1. Film scroll-scrub con 4 capítulos (journey).
2. Transición film → inventario (escena pinneada: tarjetas sobre los boxes, oscurecido, pantalla de Inventario en HTML) que se convierte en la ventana de "Recorré la app" (split: lista + ventana navegable). Eyebrow: "Recorré la app".
3. Bento de 3 celdas: informe crediticio en PDF, modo oscuro y tamaño de letra, switch "Ocultar montos" (global).
4. Planes: escenario 3D (tres losas de vidrio ahumado y aluminio que suben del piso, reflejo, tilt), toggle Mensual/Anual con odómetro, slider de stock, tabla comparativa, línea a medida con WhatsApp.
5. Descarga: tarjeta grande de vidrio negro.
6. FAQ en acordeón.
7. Footer con contacto.

**Asset plan:** film single-shot (seedance_2_5, storyboard d4606abc como referencia, frame final = panel cenital de 38e6c947); posters y frame final extraídos de los encodes; miniaturas recortadas de los mismos autos del film; logo recreado en SVG (favicon + PNG + apple-touch); portada/OG con escena generada y lockup de la marca; íconos funcionales de librería (Phosphor) para la UI densa de la app + íconos lineales propios de hatchback, sedán y pickup para las losas.

**CTA inventory (cada uno con su identidad):**
- HeroDownload: pastilla sólida #FFC53D, la flecha baja y vuelve al hover.
- NavDownload: compacta, borde dorado fino que se llena de abajo hacia arriba.
- TourLink ("Probala acá"): texto con subrayado dorado que crece.
- PlanCta: borde de aluminio; en Profesional, relleno dorado.
- CustomPlanWhatsApp: borde verde-oscuro con punto pulsante en hover.
- DownloadMain: botón grande con ícono de Windows y barra de progreso dorada al hover.
- FloatWhatsApp: círculo negro con borde fino #FFC53D.

**Reglas:** copy rioplatense con voseo, frases cortas, sin guiones largos. prefers-reduced-motion con versión estática completa (posters, tarjetas fijas, demo sin pin, planes en DOM).
