# Landings de campaña (Landing Skool 1 y 2)

Dos páginas nuevas en Elementor con el mismo contenido: `landing-skool-1` (blanca) y `landing-skool-2` (azul).
El plugin `wordpress/auren-landings` quita encabezado, pie y archivos de la comunidad, y da movimiento a la galería,
las reseñas, el botón fijo y la ventana de la app. Las dos llevan `noindex`: se llega desde anuncios.

1. `python3 scripts/skool/build.py scripts/skool/media.json claro|azul plantilla-1.php`
2. Subir la plantilla a `plugins/auren-landings/` y ejecutar `wp auren-landings cargar <id> <1|2>`.

**Desde que se editan en Elementor, las páginas del sitio son la versión buena.** `--reemplazar` borra lo editado.

En la galería, cada miniatura abre la foto o video que está en la misma posición. Personas, voz e imágenes son
generadas con IA. Reseñas y calificación son de ejemplo: se cambian por reales antes de lanzar la campaña.
`arte/` contiene lo que se subió a Medios y `arte/fuentes/` los archivos para volver a generarlo.
