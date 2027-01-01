# 7 días — ALPHA 1.1

## Probar desde Android
1. Extrae el ZIP en una carpeta.
2. Abre `index.html` con Chrome (o usa la vista previa de Acode).
3. Los cuatro archivos deben permanecer juntos.

## Editar contenido
Abre `content.js`:
- Edita o agrega capítulos dentro de `chapters`.
- Para publicar un capítulo, cambia `unlocked: false` a `unlocked: true` y reemplaza sus textos.
- Para agregar códigos de texto, duplica la estructura de un código dentro de `codes`.
- Los mensajes, títulos, remitentes y firmas normales se actualizan reemplazando únicamente `content.js`.

## Publicar / actualizar
Sube los archivos al repositorio de GitHub Pages. Para una actualización normal puedes editar `content.js` y subir el cambio. Si modificas CSS o JavaScript, también sube esos archivos.

Nota: ALPHA 1 es una web estática. Los códigos son una mecánica narrativa, no un sistema de seguridad; cualquiera que inspeccione los archivos publicados podría ver los códigos y sus mensajes.

## Identidad visual ALPHA 1.1
- `background-art.png` es la imagen de fondo. No la elimines ni cambies su nombre.
- Se muestra con `background-size: contain` para conservar proporciones, sin estirar ni aplastar.
- La opacidad del fondo está en `body::before` dentro de `style.css` (`opacity: .43`).
- Colores principales: negro `#09070d`, rojo sangre `#650d24`, lila `#c2a2d8`.
- Tipografía de títulos: Marcellus; textos/caligrafía: Cormorant Garamond.


## ALPHA 1.1
- Cuenta regresiva a la medianoche con zona horaria America/Guatemala.
- La cuenta se calcula desde la hora real y continúa correctamente después de recargar.
- Los capítulos bloqueados muestran un aviso al tocarlos.
- El botón ALPHA 1.1 muestra el aviso de actualización.

## Actualización de capítulos y códigos (versión ampliada)
- Para agregar o editar capítulos y códigos de texto, reemplaza únicamente `content.js`.
- `content.js` también contiene la configuración de la sopa de letras (`wordSearch`).
- La lógica visual y el minijuego están en `app.js` y sus estilos en `style.css`; solo necesitan reemplazarse si se modifica el funcionamiento o el diseño, no para agregar mensajes normales.
- El capítulo 3 usa `chapter-3-background.webp`; conserva este recurso junto a `index.html`.
- El código MAX entrega FILP con 3–4 palabras y MYLITTLEPRINCESS con 5 o más; con 0–2 permite reiniciar. Se resolvió así el solapamiento del puntaje 4 en las instrucciones originales.

\n## Día 4 — ASCENSO
- El capítulo del Día 4 incluye el botón JUGAR ASCENSO.
- El juego está integrado en la carpeta `ascenso/`.
- Al completar el nivel y confirmar la pantalla final, ASCENSO devuelve a DINAMIC DUO y precarga `ONEUP4U` en el apartado de códigos.
- El código ONEUP4U contiene el mensaje «Una vida mas por ti».


## Actualización — Día 4, códigos y Día 5
- El Día 4 conserva únicamente el botón JUGAR ASCENSO.
- El Día 5 contiene el juego JUGAR PIEDRA, PAPEL O TIJERA CON OSITO.
- El Día 6 contiene el capítulo Ozidaymas.
- El juego de Osito está en `osito/` y se abre dentro de DINAMIC DUO. Conserva todos sus archivos, incluida `osito/final.png`.
- Se agregaron los códigos BUBU, WIWIWI y BEBEOCHITO, todos firmados por ◇SIPRENDISHKA◇.
- Se publicó el Día 5: Ozidaymas, firmado por ELP★.
- Para publicar en GitHub Pages, sube la carpeta completa manteniendo las rutas y nombres.
\n\n## REPARACIÓN PARCIAL — REPARAR\n- DINAMIC DUO GLITCH toma como base funcional DINAMIC DUO CORREGIDO DÍA 5 Y DÍA 6.\n- El código REPARAR activa el modo de reparación parcial: 50% estética base y 50% corrupción GLITCH.\n- El código NULL abre el recuerdo «Que esta ocurriendo?» y su conversación mental, con cierre OZIDAYMAS.\n- Se restauraron capítulos, códigos, juego de Osito y navegación de la versión corregida.\n

## Día 8 — video especial
- El Día 8 está desbloqueado e incluye el botón VER NUESTRO VIDEO.
- El botón abre el reproductor de Google Drive en una pestaña nueva.
- El video permanece alojado en Drive; no aumenta el tamaño del ZIP.
- El archivo de Drive debe estar compartido como «Cualquier persona con el enlace».
