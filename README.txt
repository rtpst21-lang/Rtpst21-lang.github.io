# 7 días — ALPHA 1.1

## Probar desde Android
1. Extrae el ZIP en una carpeta.
2. Abre `index.html` con Chrome (o usa la vista previa de Acode).
3. Los cuatro archivos deben permanecer juntos.

## Editar contenido
Abre `content.js`:
- Edita el capítulo 1.
- Para publicar el capítulo 2, cambia `unlocked: false` a `unlocked: true` y reemplaza sus textos.
- Para agregar códigos, duplica la estructura de `DUPL` dentro de `codes`.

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
