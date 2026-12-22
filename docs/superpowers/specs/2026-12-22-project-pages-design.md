# Proyectos que un reclutador puede entender sin abrir GitHub

**Auditoría y propuesta de diseño para pieroscv.com · 22 de diciembre de 2026**

La pregunta que debería resolver cada página es sencilla. ¿Qué problema encontró Piero, qué hizo personalmente y qué prueba permite juzgar el resultado? La primera pantalla debe mostrar el problema, la contribución y un resultado breve, incluso antes de abrir la demostración. El lector que quiera investigar podrá probar un ejemplo, consultar los límites y abrir el código o las notas.

## 1. Qué hay publicado y por qué

[El catálogo](https://pieroscv.com/projects/) tiene 19 proyectos y **solo [Clearpath Moose](https://pieroscv.com/projects/clearpath-moose/) tiene una dirección de detalle publicada**. Las otras 18 fichas necesitan una. De ellas, Atelier ya tiene un borrador local funcional. Quedan 17 por crear desde cero. La consulta a `pieroseve.com` no resolvió en el entorno de auditoría. Tanto [Astro](../../../astro.config.mjs) como [Cloudflare](../../../wrangler.jsonc) usan `pieroscv.com`. La versión con www también sirvió el índice.

**Causa.** La [especificación de julio](2026-07-27-pieroscv-site-design.md) reunió el detalle dentro de un listado y contempló una URL por artículo del blog. La [ampliación de fotos](2026-07-28-photo-integration-design.md) añadió galerías. Ninguna definió una página por proyecto. El historial de diciembre incorporó la simulación de RoboDK, imágenes de la tesis y finalmente una página a medida para Moose. El comportamiento de producción coincide con el código de [main en la revisión auditada](https://github.com/PieroJF/pieroscv/tree/7c3d6340812d362b824b1eb11f2a187a22504678). No se encontró una colección de páginas ya construidas que Cloudflare esté ocultando.

| Punto de entrada | Hecho reproducido | Consecuencia |
| --- | --- | --- |
| [Inicio](../../../src/components/Featured.astro#L10) | Los 7 destacados abren `/projects/#identificador`, incluido Moose. | El lector aterriza dentro de una lista. Para llegar al mapa necesita otra acción. |
| [Catálogo](../../../src/pages/projects.astro#L25) | Genera 19 elementos en el mismo documento. | Un fragmento desplaza la vista. Todos comparten título de página, descripción y vista previa al compartir. |
| [Ficha](../../../src/components/ProjectCard.astro#L17) | Ninguno de los 19 títulos es enlace. Las referencias dependen de `links` y `repo`. [El estilo](../../../src/styles/global.css#L180) da un borde de botón específicamente a GitHub. | Los proyectos sin código público tienen menos posibilidades de explicar sus resultados. |
| [CV web](../../../src/data/profile.ts) | Usa anclas para pedidos, PMS, Atelier y FrED. Los 17 PDF de candidaturas locales de la muestra enlazan al índice. | Mantener la dirección del índice y sus anclas. La muestra de CV no acredita visitas ni envíos. |
| [Pruebas](../../../tests/e2e/portfolio.spec.ts#L9) | Exigen que la llegada desde los destacados deje visible el título de un artículo seleccionado por ancla. [Otra prueba](../../../tests/e2e/gallery.spec.ts#L49) busca el hash literalmente. | La suite actual protege el recorrido antiguo. Necesita comprobar por separado el acceso directo y la compatibilidad. |

### Destino de las referencias de cada ficha

Se cuentan los destinos de lectura, aparte de la ampliación de fotos y la reproducción integrada. Los grupos son excluyentes. «Solo GitHub» describe los enlaces, aunque FIAB ya permite ver la simulación en la tarjeta.

| Mejor destino propio disponible hoy | Fichas | Proyectos |
| --- | ---: | --- |
| Página de proyecto | 1 | Moose |
| Artículo del blog entre las opciones | 5 | QArm, FrED, accionamiento, planos, planificación |
| Otra tarjeta del listado | 1 | Asistente del hotel |
| Solo enlaces a GitHub | 8 | FIAB, Atelier, recuperación de trabajos, Closed Title, FIWB, Forging, herramientas académicas, Panoptes |
| Sin enlaces de referencia | 4 | Pedidos, PMS, plataforma multihotel, punto de venta |

Hay 25 enlaces de referencia. Doce fichas enlazan a 13 repositorios públicos de PieroJF, porque las herramientas académicas son dos. Siete fichas carecen de repositorio público enlazado. Siete fichas tienen imagen. Las 12 restantes necesitan una propuesta visual que explique el trabajo sin depender de una captura de producción.

### Qué comprobamos

- Comparamos el dominio, el [sitemap](https://pieroscv.com/sitemap-0.xml), la lista de proyectos, el HTML entregado, las ramas y los archivos. En la captura de referencia `main`, `origin/main` y la base de `codex/atelier-metrology` coincidían en `7c3d634`. Había tres archivos modificados y siete nuevos de Atelier sin confirmar. Se mantuvieron intactos.
- Consultamos las 19 direcciones que resultarían de usar literalmente el identificador de la tarjeta bajo `/projects/`. Las 19 respondieron 404, incluida `moose-navigation`. La dirección pública real `clearpath-moose` y los cinco artículos enlazados respondieron 200. Las rutas hipotéticas no se presentan como enlaces rotos del sitio.
- La copia de revisión antigua incluye un prototipo privado en `/projects/atelier/`. La versión actual en el equipo usa `/projects/atelier-metrology/`. No hay evidencia de que la primera haya sido ruta pública. La especificación preserva la segunda y excluye la geometría privada.
- Recorrimos inicio, QArm, galería, búsqueda, filtros, mapa, cambio de fuente y regreso con Chromium. A 390 px también probamos el control de reproducción de FIAB, la navegación al PMS, el CV y la lectura del índice sin JavaScript. Los 19 textos permanecen accesibles sin scripts. El mapa deja diez botones visibles sin función en ese modo. Su aviso conserva el acceso al vídeo y al método.
- En la compilación local existente de Atelier, a 390 y 1440 px, las flechas permitieron recorrer los cuatro ángulos y el enlace de vuelta regresó a la ficha. Se inspeccionaron los repositorios, documentación, informes y pruebas relevantes. Esta revisión no ejecutó los equipos físicos, las baterías de pruebas de cada proyecto ni una prueba con reclutadores. No se infieren tasas de abandono.

| Ancho de navegador | Altura de las 19 tarjetas | Inicio de referencias de QArm | Enlace de regreso de Moose |
| ---: | ---: | ---: | --- |
| 320 px | 13 667 px | 853 px | Oculto |
| 390 px | 12 021 px | 743 px | Oculto |
| 768 px | 8 253 px | 451 px | Visible |
| 1024 px | 7 381 px | 370 px | Visible |
| 1440 px | 7 170 px | 352 px | Visible |

Medidas en píxeles CSS con una ventana de 844 px de alto, animaciones reducidas y entrada desde QArm en inicio. La altura cubre desde el borde superior del primer artículo hasta el borde inferior del último. A 390 px equivale a unas 14,2 pantallas de tarjetas. A 320 px ni siquiera empieza la primera fila de referencias dentro de la ventana.

### Fricciones que se pueden reproducir

1. **Regreso en móvil.** El [estilo de Moose](../../../src/styles/moose.css#L110) oculta Projects hasta 660 px y deja el enlace externo. En ese ancho el botón del segundo mapa también dice «GitHub». Identificar cada mapa por su contenido y conservar el regreso en todos los tamaños.
2. **Pérdida de filtros.** Filtrar Robotics, buscar «moose», entrar en el mapa y usar Projects devuelve 19 fichas. Atrás del navegador conserva una. Además, tras elegir AI & automation y pulsar Booking system, la pantalla cambia a All con 19 fichas mientras la URL todavía contiene el filtro anterior. Corregir la contradicción al resolver un ancla que queda fuera del filtro.
3. **Accesibilidad.** El [enlace de galería](../../../src/components/ProjectGallery.astro#L16) muestra «4 images» y su nombre accesible omite esas palabras. La [inspección de puntos](../../../src/lib/moose-viewer.js#L274) necesita puntero, aunque rotar y ampliar admite teclado. Incluir el texto visible en el nombre, selección de puntos por teclado, lectura de coordenadas y una explicación equivalente fuera del lienzo.
4. **Texto técnico antes de la evidencia.** Los dos párrafos de las 19 tarjetas suman 1 135 palabras separadas por espacios. Reducir el índice a una frase por proyecto, conservar términos de búsqueda y llevar la explicación larga a cada página. Evita repetir el mismo texto entre inicio, listado, detalle y blog.

## 2. Cómo se debería leer un proyecto

**En el listado**, el título enlazado precede a la foto en móvil. Le siguen el contexto, una frase de resultado y un enlace descriptivo al caso. Una imagen que ya amplía una galería conserva esa función. Vídeo, ampliación y enlaces se mantienen como controles independientes. No se superponen áreas de pulsación.

**En el detalle**, volver a los resultados siempre queda visible. El encabezado identifica el proyecto y si fue un ensayo físico, simulación, piloto, producto o ejercicio controlado. Una pregunta concreta introduce el problema. La respuesta explica en primera persona el aporte de Piero y separa el resultado del equipo. La evidencia inicial es legible antes de interactuar. Un control sencillo cambia una condición y actualiza el resultado con su explicación.

**Al final**, una nota breve explica qué no se puede concluir. Las fuentes, el artículo técnico, el vídeo y GitHub aparecen según disponibilidad. Hay un proyecto relacionado y acceso al CV y a contacto. La persona que abre un enlace desde una candidatura puede entenderlo sin cuenta, descarga ni conocimiento del repositorio.

**Dirección visual.** Reutilizar Space Grotesk, Inter, el azul tinta y el verde del sitio. Dos columnas en escritorio, relato y demostración. En móvil, una columna con título, resultado, demostración y método en ese orden. El color acompaña una palabra o cifra. Fotos de laboratorio para hardware, gráficos y comparativas para experimentos y ejemplos sintéticos para operaciones. Sin carruseles automáticos ni animación obligatoria.

## 3. Guion y evidencia de los 19 casos

Las rutas se leen a partir de `/projects/` y terminan con barra. Las etiquetas en inglés corresponden al público de la web. La maqueta PDF representa distintos estados mediante enlaces internos. La versión web propuesta utiliza controles de página y conserva el mapa 3D real.

### Robótica

| Caso y ruta | Qué puede hacer el visitante | Prueba y límite editorial |
| --- | --- | --- |
| 01 · QArm · `qarm-fruit-sorting` | Comparar «Standard layout» con «Stress test» y ver el [brazo en acción](https://www.youtube.com/watch?v=Ie2_2Y-FOgI). | El informe final de laboratorio, §§7.3 y 7.4, recoge 13/14 y 13/13, faltaba una pieza en el segundo montaje. Con fruta junta o invertida se obtuvieron 7/14. Un agarre vacío quedó registrado como éxito. Los [44,8 mm](https://github.com/PieroJF/Robot-qarm-fruit-sorting/blob/master/docs/SPRINT_REPORT_2026-04-21.md#L49-L54) son el residuo máximo del reajuste con cuatro puntos. Corregir el resumen y las notas que lo presentan como distancia física del fallo. Los 0,0002 mm son consistencia del modelo numérico. |
| 02 · FIAB · `robodk-fiab` | Ver la estación, el montaje terminado y la [secuencia](https://github.com/PieroJF/fiab-assembly-cell-original/blob/master/media/hero.gif). | Destacar diseño de mesa XY, 66 objetivos, turnos de los cuatro brazos y Python. [146 elementos y 131 matrices idénticas](https://github.com/PieroJF/fiab-assembly-cell-original/blob/master/legacy/layout_v1.md#L29-L36) verifican la lectura de la estación simulada. Evitar atribuirse toda la entrega grupal. |
| 03 · Atelier · `atelier-metrology` | Elegir 30°, 60°, 120° o 180° y ver cómo cambia la desviación del diámetro, de 33,94 a 0,80 µm. | Experimento sintético de 6 000 perfiles por ángulo. Separar de la figura 10 de la tesis, con errores medios absolutos de 143,0, 16,4 y 1,8 µm en cuatro secciones simuladas. Los 25 µm son un objetivo de diseño. Validación física pendiente. Usar figuras públicas y el ejercicio sintético. Excluir nuevos CAD, vistas de RViz y nubes de la pieza sin autorización específica por [reserva de propiedad intelectual](https://github.com/PieroJF/Atelier-Project---Optical-metrology-3D-laser-scanning/blob/main/README.md#L101-L106). |
| 04 · Moose · `clearpath-moose` | Conservar [los dos mapas](https://pieroscv.com/projects/clearpath-moose/), rotar, consultar un punto y ver el vídeo de la pendiente. | Conservar el ancla `moose-navigation`. Piero hizo el mapa de pendientes y rugosidad y colaboró en el filtro de posición. Otra integrante hizo A*. Ver una celda una vez cuenta para cobertura. Se necesitan tres lecturas para asignar coste. Las cifras corresponden a Webots. |
| 05 · FrED · `fred-factory` | Alternar entre la primera fase y el ciclo completo en una barra proporcional. | El [registro físico](https://github.com/PieroJF/Fred-Factory-xArm-robot-assembly-line/blob/main/sample-output/output.txt) da 125,9 s frente a 120 s, luego 118,7 s y 503,3 s en total con esperas. Las 41 unidades/hora son una simulación aparte. El aporte de Piero fue el robot y su integración. |
| 06 · Planificación · `lattice-planning` | Cambiar la interpretación de las coordenadas de la misma cuadrícula y ver por qué cambia la distancia. | [Se documentaron dos problemas](https://github.com/PieroJF/lattice-motion-planning-ros2/blob/master/README.md#L215-L218), escala por diez y velocidad angular superior al límite declarado. No declarar un ganador. El exportador YAML para Nav2 no acredita ejecución en un robot real. |

### IA y automatización

| Caso y ruta | Acción y resultado | Evidencia y límites |
| --- | --- | --- |
| 07 · Pedidos · `purchase-orders` | Cambiar de un trabajo compatible a dos. El primero produce una propuesta revisable. El segundo queda en cola con el motivo. | Piero reconstruyó en TypeScript el flujo de n8n. Desde octubre de 2026 el servicio operó en paralelo al proceso manual. La documentación profesional respalda el relato. No se localizó una suite independiente del servicio. No cuantificar ahorro ni sustitución total. |
| 08 · Asistente del hotel · `hotel-ai-chatbot` | Alternar entre consultar una habitación y pedir una noche más. La segunda acción requiere confirmación de personal autorizado. | Separar procedimientos, inventario del momento y propuestas de modificación. Se revisaron pruebas de búsqueda híbrida y de confirmación. Usar preguntas preescritas en español y una breve explicación en inglés. Sin conexión a reservas reales. |
| 09 · Motor · `drive-control` | Alternar [foto del banco](https://pieroscv.com/blog/argos-can-reverse-engineering/) y diagrama simplificado del control directo. | La documentación describía los mensajes. Piero estudió su orden y verificó el control del accionamiento en banco. El valor del equipo no equivale al ahorro. Excluir tramas, comandos y parámetros industriales. |
| 10 · Planos · `drawing-automation` | Ver una pieza ilustrativa con sus vistas y después el paquete A3/A4. | [Relato de Argos](https://pieroscv.com/blog/solidworks-drawing-automation/). Automatización de vistas, datos, cotas, listas y exportación. La referencia es «de horas a minutos», sin porcentaje inventado. Evitar mezclar un toolkit de la tesis con este trabajo. |

### Software

| Caso y ruta | Acción y resultado | Evidencia y límites |
| --- | --- | --- |
| 11 · Recepción · `bora-pms` | Comparar dos pagos con fecha y referencia iguales. Cambiar el importe revela una diferencia al cerrar el turno. | Se contrastaron las reglas y las pruebas de conciliación. Emplear importes ficticios y explicar el control como parte de la entrega de turno. Mantener el acceso desde el asistente. |
| 12 · Multihotel · `hotel-saas` | Comparar una transferencia correcta con otra que conserva el número de reservas y cambia el saldo. | Las pruebas revisadas cubren conciliación e independencia de propiedades. Las 1 472 pruebas aprobadas corresponden a una ejecución histórica documentada. No son un porcentaje de cobertura ni una certificación. |
| 13 · Comercio · `retail` | Pasar de una venta cobrada a una factura rechazada. El cobro permanece registrado. | La revisión de pruebas de preventa, caja y recuperación fiscal respalda la separación de estados. Identidad del cliente, numeración e importes ficticios. Sin presentar la operación como totalmente desconectada. |
| 14 · Panoptes · `panoptes` | Marcar una rutina de muestra y comparar con una semana nueva. | [Aplicación original](https://github.com/PieroJF/panoptes). El registro real usa almacenamiento local. La maqueta web mantiene su ejemplo en memoria y lo etiqueta como tal. Los vídeos externos requieren conexión. |

### Código abierto

| Caso y ruta | Acción y resultado | Evidencia y límites |
| --- | --- | --- |
| 15 · Recuperación · `workflow-recovery` | Ver qué pasa con un archivo verificado, uno terminado sin marca y otro ausente al interrumpir un trabajo. | [Tres ejercicios controlados](https://github.com/PieroJF/claude-workflow-resilience/blob/main/docs/design-notes.md#L122-L128). El sistema conservó material válido y pidió revisión. Ejemplo de seis escenarios, sin ejecutar tareas reales. |
| 16 · Closed Title · `closed-title` | Cambiar de sesión antes de confirmar el cierre. Ver la cancelación en la sesión equivocada. | [Prueba concreta](https://github.com/PieroJF/closed-title/blob/main/hooks/register.test.ts#L336-L360). Sustituir el recuento antiguo de 52 por un comportamiento comprobable. Contar declaraciones o expandir bucles en la versión posterior no demuestra cuántas pruebas pasaron. |
| 17 · FIWB · `execution` | Recorrer el orden T1, T2, T4, T3, T5 y mostrar las dos decisiones pendientes. | [Ejercicio de siete tareas](https://github.com/PieroJF/fuck-it-we-ball/blob/main/testing/smoke-test.md#L7-L18). Hubo 23 asignaciones a agentes. Se autorizó una acción de prueba y se conservaron los archivos. Sin acceso a agentes desde la web. |
| 18 · Forging · `forging-skill` | Comparar la respuesta al tercer escenario antes y después de añadir la revisión. | [Ensayo abierto](https://github.com/PieroJF/forging-skill/blob/main/docs/tdd-evidence.md#L23-L58). El resultado pasó de 3/4 a 4/4 en esos casos. Descartar el primer test que sugería la respuesta en las opciones. |
| 19 · Evaluación académica · `academic-tools` | Retirar la rúbrica oficial y comparar dos políticas para el mismo problema. | [Dr. Joe](https://github.com/PieroJF/dr-joe/blob/master/references/input-protocol.md) ofrece criterios generales con permiso. [Dr. Pavlov](https://github.com/PieroJF/dr-pavlov/blob/main/SKILL.md#L14) exige la rúbrica oficial para calificar. Ningún envío de trabajos reales. |

## 4. Decisiones de diseño y criterios de aceptación

La propuesta cubre los 19 proyectos actuales. Las etiquetas «supuesto» identifican elecciones de diseño recomendadas que Piero puede modificar al revisar el conjunto. Las dos especificaciones de julio siguen describiendo su alcance original. Este documento se limita a la nueva navegación, contenido y evidencia.

| Decisión | Elegido | Por qué | Consecuencia |
| --- | --- | --- | --- |
| 1. Alcance | Una URL por caso y un índice, conservando el blog. | Es el objetivo solicitado. La página explica la contribución, mientras el artículo documenta el método. | Evitar duplicar artículos. Las 19 fichas siguen disponibles durante la migración. |
| 2. Arquitectura | Generación estática en Astro siguiendo [el blog](../../../src/pages/blog/%5Bslug%5D.astro). Una plantilla compartida para 17 páginas y dos rutas especiales, Moose y Atelier. | Hay un precedente estático y dos experiencias que conviene conservar. | Excluir las dos especiales de la generación común. Atelier debe tener una variante pública segura antes de enlazarla. |
| 3. Identidad y contrato | Mantener `slug` como ancla histórica y definir un único resolver de ruta canónica. Usar el nombre de la ficha salvo la excepción explícita `moose-navigation` a `clearpath-moose`. | El slug existente de Moose no es su URL pública. | Inicio, CV, listado, páginas relacionadas, metadatos y sitemap comparten el resolver. Las referencias externas no duplican el enlace principal. Retirar autorreferencias de Moose y Atelier. Resolver el vínculo relacionado del asistente por identificador para abrir `/projects/bora-pms/`. Reservar `#bora-pms` para el índice y los vínculos antiguos. |
| 4. Datos | Conservar el catálogo tipado. Asociar por identificador el problema, contribución personal, contexto, resultado, prueba, limitación, estados de la demo, texto alternativo, fuentes públicas y enlaces opcionales. | Se evita copiar datos en 19 archivos. | Exigir unicidad y cobertura al compilar. Los casos sin repositorio omiten GitHub. Las fuentes privadas quedan fuera del repositorio y del paquete entregado al navegador. |
| 5. Navegación | Enlaces HTML directos desde los siete destacados, los 19 títulos y los cuatro enlaces del CV. Conservar todos los destinos antiguos del índice. | Los CV y marcadores anteriores deben seguir funcionando. | Si hay filtro activo, asociar área válida y búsqueda a la entrada de historial concreta que nació en el índice filtrado. Conservarla al recargar esa entrada. Una visita independiente desde inicio, CV u otro caso debe ignorar cualquier estado anterior. Si faltan scripts o almacenamiento, usar el enlace HTML al ancla del índice. |
| 6. Filtros | Conservar `area`, `q`, recuento y resultado vacío. Indexar texto relevante de los detalles sin obligar a mostrarlo. Al pedir una ficha excluida, limpiar los parámetros incompatibles y actualizar la vista en la misma operación. | La búsqueda actual depende del texto visible. El cruce entre proyectos ya genera una URL incoherente. | Probar «camera wrist», atrás y adelante, recarga, sin resultados y salto al PMS. Restituir foco y posición al volver. Comprobar también Robotics + moose → mapa → inicio → mapa → volver. Esta segunda visita debe mostrar el índice sin filtros anteriores. |
| 7. Presentación | Inglés británico, títulos comprensibles y comparaciones de dos estados, salvo cuatro ángulos en Atelier y el visor de Moose. **⚠ Supuesto de diseño.** | El sitio está en inglés y los ejemplos muestran consecuencias. | El número de opciones en el PDF es orientativo para la web. Priorizar evidencia real sobre decoración. |
| 8. Privacidad y autorizaciones | Solo datos demostrativos locales, predefinidos, sin entradas libres, accesos de clientes, cargas de documentos ni llamadas a modelos. Presentar el caso empresarial como ilustración. | No hace falta exponer datos operativos para mostrar cómo decide el sistema. | La revisión del material nuevo de Atelier se separa del resto del catálogo. Publicar únicamente la variante sintética y material previamente divulgado mientras falte autorización para otras vistas. |
| 9. Estados y errores | Mostrar un resultado completo sin scripts. Activar controles tras inicializarlos. Acompañar medios con texto y conservar imagen o explicación ante fallos de vídeo, lienzo o datos. | El caso debe poder leerse sin ejecutar la demo. | Ausencia de fuentes opcionales no deja enlaces vacíos. Un slug desconocido devuelve 404. Datos inválidos o una URL repetida fallan en compilación. |
| 10. Interacción accesible | Botones, enlaces y grupos de selección nativos, indicadores de foco, lectura de cambios, pie de imagen y textos alternativos. Sin movimiento forzado. | El teclado debe permitir comparar el resultado sin depender del color ni del ratón. | Ofrecer tabla o texto equivalente. Objetivo táctil de 44 px. Respetar movimiento reducido y Escape, mantener el foco al cerrar. |
| 11. Rendimiento y coste | Reutilizar Astro, tipografías locales, imágenes adaptativas, galería y Worker estático. Diferir vídeos y mapas al caso pertinente. Sin servicio de pago ni dependencia de GitHub en tiempo de lectura. | El catálogo no debe cargar todos los experimentos. | Comparar transferencias del índice con las de la revisión base bajo iguales condiciones. Evitar descargar vídeo completo antes de reproducir. No asumir coste de alojamiento nulo. |
| 12. Compartir y medir | Una URL canónica, título, descripción y vista previa por caso, sin filtros. Evaluar rutas con la analítica existente si está activa. **⚠ Supuesto de diseño.** | Una URL individual se puede compartir y medir sin instrumentar contenido de cliente. | No registrar el texto de búsqueda, datos de demostración ni identidad. La visita a una URL no prueba interés ni conversión. |
| 13. Entrega y reversibilidad | Validar en entorno local y de revisión antes de cualquier publicación. Conservar el trabajo de Atelier aparte y evitar que un push accidental active Workers Builds. | El alojamiento se integra con Git y el árbol de trabajo no estaba limpio. | Revertir únicamente la revisión de navegación si falla. Mantener los slugs originales y el mapa de Moose. La aprobación del diseño no publica archivos. |

### Pruebas que debe superar el sitio resultante

- Construcción limpia de las 19 páginas, exactamente una por proyecto, más el índice. Cada destino responde 200 y coincide con su canonical. Sin títulos ni URL de detalle repetidos. Las 19 anclas antiguas siguen revelando el proyecto correcto.
- Comprobar inicio, índice, enlaces de CV y relacionados directamente. Probar que una galería o el botón de reproducción no disparan la navegación. Extender las pruebas de [galería](../../../tests/e2e/gallery.spec.ts), [navegación](../../../tests/e2e/portfolio.spec.ts), [accesibilidad](../../../tests/e2e/a11y.spec.ts) y [capturas](../../../tests/e2e/visual.spec.ts).
- En 320, 390, 768, 1024 y 1440 px, comprobar lectura sin solapamientos, regreso visible y controles usables. Recorrer con teclado, movimiento reducido, scripts desactivados y multimedia indisponible. Revisar WCAG 2.2 AA con pruebas automatizadas y manuales.
- Verificar las cifras frente a su fuente y recorrer todos los escenarios sin ejecutar operaciones reales. Distinguir ensayo físico, simulación, ejemplo ficticio y observación histórica. Comprobar el contenido empaquetado y las vistas previas sociales.
- Como prueba de comprensión propuesta, pedir a una persona ajena al desarrollo que identifique el problema, la aportación personal y un resultado o limitación sin abrir GitHub. Es un criterio de evaluación pendiente para la web futura, no una prueba realizada en esta auditoría.
