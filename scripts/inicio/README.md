# Página de inicio en Elementor

`build.py` genera la plantilla nativa de Elementor (contenedores y elementos gratuitos). El plugin
`wordpress/auren-inicio` solo pone el scroll suave, las animaciones y los carruseles.

1. `python3 scripts/inicio/build.py scripts/inicio/media.json pagina.json`
2. Guardar el JSON como `plugins/auren-inicio/plantilla.php` (archivo PHP que devuelve el texto).
3. `wp auren-inicio cargar <id>` en una página con el campo `_auren_landing` = `1`.

**Desde que se edita en Elementor, la página del sitio es la versión buena.** No volver a cargar la
plantilla con `--reemplazar`: borraría lo editado. `wp auren-inicio html <id>` entrega el borrador para revisarlo.

Quien tiene sesión iniciada ve la página con el encabezado y la barra lateral de BuddyBoss; la barra azul y el
menú propios (`au-barra`, `au-nav`) son solo para visitantes. El editor de Elementor siempre muestra todo.

`arte/` contiene las fuentes de las imágenes y `arte/final/` lo que se subió a Medios.
Los textos, cifras, reseñas y videos son de muestra y se deben sustituir por datos reales antes de publicar.
