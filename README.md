# Landing Clínica Los Alerces

Versión 7, "Hilo del cuidado". Sitio estático (HTML, CSS y JS sin build). Lenis, GSAP + ScrollTrigger y las tipografías van en `vendor/`, sin CDN.

- **Vercel:** Framework Preset "Other", sin build command ni output directory. Cada push a `main` publica.
- **Hosting tradicional:** subir el contenido de esta carpeta tal cual.
- **Volver atrás:** la etiqueta `v6` guarda la versión anterior completa.
- **Indexación:** el sitio lleva `noindex` hasta que la clínica valide la propuesta. Para abrirlo, quitar la meta `robots` de `index.html` y la cabecera `X-Robots-Tag` de `vercel.json`.
- **Caché:** `img/` y `vendor/` se guardan un año en el navegador. Si cambia el contenido de un archivo, hay que cambiarle el nombre.

## Animaciones

`main.js` mide el documento y dibuja una sola línea (el hilo) que nace en la portada, pasa por Alexito, acompaña las 8 líneas y termina en la frase de cierre. El contenido siempre está en el HTML: sin JavaScript se lee completo, y con "reducir movimiento" todo queda dibujado y quieto. Para ver las animaciones igual, abrir con `?anim=1`.

## Pendiente

- Dirección, teléfono, correo, servicios y convenios: aparecen como "Por confirmar".
- **El formulario NO envía datos.** Solo valida en el navegador. Falta definir el destino; buscar `PENDIENTE` en `main.js`.
- Fotos marcadas con `data-reemplazar="foto-real"`.
- Confirmar la cifra "3 protagonistas del cuidado".
