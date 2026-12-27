# Landing Clínica Los Alerces

Versión 8, "Cubos por línea". Sitio estático (HTML, CSS y JS sin build). Lenis, GSAP (ScrollTrigger, SplitText, MotionPath), three.js y las tipografías van en `vendor/`, sin CDN. Licencias en `LICENSES.md`.

- **Vercel:** Framework Preset "Other", sin build command ni output directory. Cada push a `main` publica.
- **Hosting tradicional:** subir el contenido de esta carpeta tal cual.
- **Volver atrás:** la etiqueta `v7` guarda la versión anterior completa.
- **Indexación:** el sitio lleva `noindex` hasta que la clínica valide la propuesta. Para abrirlo, quitar la meta `robots` de `index.html` y la cabecera `X-Robots-Tag` de `vercel.json`.
- **Caché:** `img/` y `vendor/` se guardan un año en el navegador. Si cambia el contenido de un archivo, hay que cambiarle el nombre.

## Animaciones

- `cubos.js`: las 8 figuras de cubos. Cada línea es una figura y cada componente es un bloque (36 en total). Se carga aparte, después de la página. `FIGURAS` define la posición de cada cubito.
- `main.js`: menú, formulario, hilo y movimiento de cada sección. En computador, las 8 líneas son una sección fijada; en celular, las figuras quedan arriba y los textos pasan por debajo.
- `img/figura-1.webp` a `figura-8.webp` (y sus versiones chicas `-s`), más `sueltos.webp`: imágenes fijas de las mismas figuras, para quien no tiene gráficos 3D, no tiene JavaScript o pidió reducir el movimiento. Si se cambia una figura, hay que volver a generar su imagen, con otro nombre.
- El contenido siempre está en el HTML. Con "reducir movimiento" todo queda visible y quieto; para ver las animaciones igual, abrir con `?anim=1`.
- El telón de entrada sale una vez por sesión del navegador.

## Pendiente

- Dirección, teléfono, correo, servicios y convenios: aparecen como "Por confirmar".
- **El formulario NO envía datos.** Solo valida en el navegador. Falta definir el destino; buscar `PENDIENTE` en `main.js`.
- Fotos marcadas con `data-reemplazar="foto-real"`.
- Confirmar la cifra "3 protagonistas del cuidado".
