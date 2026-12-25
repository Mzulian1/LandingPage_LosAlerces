# Landing Clínica Los Alerces

Sitio estático (HTML, CSS y JS sin build) con scroll suave Lenis y animaciones GSAP + ScrollTrigger. Las librerías van en `vendor/`, sin CDN.

- **Vercel:** importar el repositorio, Framework Preset "Other", sin build command ni output directory.
- **Hosting tradicional:** subir el contenido de esta carpeta tal cual.
- **Pendiente:** dirección, teléfono, correo y servicios de la clínica (sección Contacto).
- **Indexación:** el sitio lleva `noindex` hasta que Javier valide la propuesta. Para publicarlo, quitar la meta `robots` de `index.html` y la cabecera `X-Robots-Tag` de `vercel.json`.

## Animaciones

Lenis (scroll con inercia) y GSAP + ScrollTrigger (titulares por palabra, imágenes con máscara y desplazamiento, cifras que cuentan, navegación lateral de las líneas, barra de progreso). Respetan la preferencia "reducir movimiento" del sistema; para verlas igual, abrir el sitio con `?anim=1`.
