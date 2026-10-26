# Comunidad de muestra · 26 de octubre de 2026

El propietario autorizó treinta perfiles ficticios claramente identificados y conversaciones de muestra, usando las funciones existentes de WordPress/BuddyBoss. Pidió expresamente no modificar código de la web o la app para esta tarea. No se cambiaron archivos de aplicación, plugins, tema ni ajustes globales; esta entrega es de datos nativos y documentación.

## Cuentas y etiquetas

- **30 Suscriptores**: `muestra_auren_01` a `muestra_auren_30`. Ejemplo de nombre visible: `Ana · Usuario de muestra`.
- Biografía WordPress: indica que se trata de un perfil ficticio de muestra, que no representa a un alumno real y que sus mensajes son ejemplos.
- Los usuarios creados desde WordPress tenían vacío el nombre de xProfile. Se rellenó **el campo existente 1**, sin crear campos nuevos, con el mismo nombre etiquetado para que BuddyBoss conserve la identificación del autor.
- Correos reservados `@example.invalid`, sin direcciones de personas reales. Se solicitó `send_notification=false`; el conector confirmó que no envió los avisos de registro. Las contraseñas fueron generadas por WordPress y no se devolvieron ni guardaron.
- Sin fotos de terceros ni datos inventados de contacto, ingresos o capital. Las demás preguntas opcionales de perfil permanecen vacías. Las biografías se guardaron en el campo nativo de WordPress; no se añadió un bloque de biografía a la app.
- Verificación posterior: las treinta cuentas mantienen el rol Suscriptor y no tienen roles privilegiados. No se asignaron manualmente puntos, rangos ni matrículas; los hooks de GamiPress y de grupos conservan su funcionamiento nativo.

## Actividad publicada y comprobada

| Elemento | Cantidad |
| --- | ---: |
| Perfiles etiquetados | 30 |
| Incorporaciones a grupos públicos, rol miembro | 30 |
| Conversaciones de muestra en grupos | 7 |
| Respuestas de muestra en esas conversaciones | 21 |
| Reacciones de muestra, únicamente a hilos nuevos de muestra | 7 |
| Comentarios de muestra en artículos del blog | 9 |
| Nuevos temas/respuestas en foros | 0 / 0, pendientes |

Se repartieron las cuentas entre Crypto Masters, Copytrading Elite, Forex Pro, Acciones, Índices, Commodities Masters y Futuros, todos públicos en la auditoría. Cada hilo del grupo tiene tres respuestas de otras cuentas de muestra; las dos cuentas que no intervienen en esos hilos participan en el blog. Hay estilos de saludo/formulación diversos, sin fingir experiencias reales con Auren, testimonios o ganancias.

Cada texto comienza con **Conversación de muestra** o **Comentario de muestra**, además del nombre etiquetado. No se etiquetó ni se envió mensajes privados a personas reales. Las reacciones se limitaron a los nuevos hilos de muestra. Los comentarios de actividad usaron la opción nativa de omitir sus notificaciones; no se desactivaron reglas globales de avisos/correo. Los comentarios del blog se publicaron administrativamente como ejemplos identificados, asociados a los usuarios registrados; todos esos artículos tenían los comentarios abiertos.

La noticia de julio de 2025 se comentó expresamente como nota histórica: no se presentó su plazo ni sus datos como actualidad. Las demás conversaciones tratan de aprender conceptos, consultar fuentes y plantear dudas; no recomiendan operaciones, inversiones o rendimientos.

Los contadores nativos de miembros y actividad incluyen estas muestras. Al interpretar métricas o revisar logros/rangos, identificarlas por el prefijo `muestra_auren_`; no se añadieron filtros de analítica ni se cambiaron reglas de gamificación.

## Verificación real

Una sesión de alumno consultó la API de la app y comprobó los **30 nombres marcados**, los siete hilos, sus 21 respuestas y sus reacciones. El perfil nativo de BuddyBoss de una muestra también mostró la etiqueta. Para buscar personas en la app se utiliza `muestra`: el buscador de BuddyBoss busca nombres públicos y no devolvió resultados para el prefijo interno `muestra_auren_` en esa consulta. Esto fue una corrección de la comprobación, no un cambio de código o configuración.

Se releyeron los nueve comentarios WordPress y se comprobaron su usuario registrado, artículo, nombre etiquetado y estado aprobado. Las sesiones temporales de verificación se cerraron. No se alteró el perfil ni el progreso de la cuenta real de alumno usada para leer.

## Foros pendientes y permiso necesario

Los ocho temas de foro y dieciséis respuestas están preparados en `docs/evidence/sample-forum-drafts-2026-10-26.json`, **no publicados**. El administrador nativo de BuddyBoss redirige la creación clásica de temas a su panel de discusiones. La API nativa publica con el usuario autenticado. Para continuar desde los perfiles de muestra se necesitan credenciales conocidas para ellos; la operación de fijar contraseña explícita fue rechazada por el conector, cuyo contrato exige **Power mode** para esa operación. La creación sin contraseña explícita sí fue permitida y WordPress generó sus valores internamente.

No se generaron claves alternativas de acceso ni se modificó código para eludir esa restricción. Tampoco se insertaron temas/replies directamente con metadatos o contadores de BuddyBoss improvisados. Cuando el propietario habilite el permiso correspondiente, continuar con autenticación y publicación normales para estas cuentas de muestra, conservando validación, moderación y contadores nativos. No recrear las treinta cuentas ni repetir los mensajes ya existentes.

## Continuidad y reversión

`docs/evidence/sample-community-2026-10-26.json` contiene IDs de usuarios, membresías, actividades, comentarios de actividad, reacciones y comentarios WordPress, además de las comprobaciones. No contiene contraseñas, cookies, nonces, claves ni el enlace privado de acceso.

Para revisar en WordPress: Usuarios → buscar `muestra_auren_`. Para verlos en la app: Comunidad → Personas → buscar `muestra`, y actualizar Comunidad/grupos para traer el contenido actual. La app conserva su versión 0.7.0 porque los cambios son de datos, compartidos con WordPress.

Para retirar la demostración, revisar primero si personas reales han respondido y conservar esas aportaciones. Trabajar únicamente con los IDs del manifiesto y funciones nativas de WordPress/BuddyBoss; no restaurar toda la base de datos ni borrar por nombres generales. Cowboy creó checkpoints automáticamente para algunas órdenes CLI; restaurar uno de forma global podría deshacer trabajo legítimo posterior. No se entregó ni ejecutó un borrado masivo.
