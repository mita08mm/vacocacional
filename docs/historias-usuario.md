# Historias de usuario y funcionalidades

Plataforma de pruebas del Gabinete Psicopedagógico (Ciencias de la Educación, UMSS).
Base: [analisis-plataforma.md](analisis-plataforma.md) y el diagnóstico de [proyecto-grado.md](proyecto-grado.md).

## Roles

| Rol | Quién es | Resumen |
|---|---|---|
| **Evaluador** | Auxiliar de extensión y practicantes | Sube y gestiona pruebas, aplica, revisa resultados |
| **Evaluado** | Orientado: estudiante de colegio, universitario o externo (desde 16 años) | Rinde las pruebas que le asignan |
| **Administrador** | Coordinador del Gabinete | Lo mismo que el evaluador + gestiona usuarios (fase con login) |

Estado: ✅ hecho · ⏳ pendiente

---

## Épica 1 · Banco de pruebas (evaluador) — MVP 1

| ID | Historia | Criterios de aceptación | Estado |
|---|---|---|---|
| HU-01 | Como evaluador quiero **ver la lista de pruebas** para encontrar la que necesito. | Lista con nombre, sigla, tipo, estado, n.º de secciones y preguntas, fecha de actualización. Búsqueda por nombre o sigla. Pestañas Activas / Archivadas. | ✅ |
| HU-02 | Como evaluador quiero **crear una prueba** con sus datos generales. | Nombre (obligatorio), sigla, tipo (intereses, aptitudes, personalidad, complementario, otro), edad mínima, descripción, instrucciones para el evaluado. Se crea como **borrador**. | ✅ |
| HU-03 | Como evaluador quiero **definir las escalas** que mide la prueba para que se calculen puntajes. | Código (único en la prueba) y nombre obligatorios, descripción opcional. Al borrar una escala usada, se avisa y se quita de las preguntas. | ✅ |
| HU-04 | Como evaluador quiero **organizar la prueba en secciones** (p. ej. subpruebas del PMA). | Cada sección: título, instrucciones, tiempo límite opcional y tipo de respuesta (opción única, selección múltiple, Sí/No, Likert, abierta, lista de palabras). Agregar, reordenar y eliminar. | ✅ |
| HU-05 | Como evaluador quiero **agregar preguntas una por una**. | Enunciado obligatorio. Sí/No y Likert: opciones comunes a la sección con su valor; la pregunta se asigna a una escala y puede puntuar al revés. **En Sí/No y Likert, cada pregunta puede tener su respuesta correcta** (p. ej. Bien/Mal del PMA numérico) y entonces puntúa por acierto. Opción única: mínimo 2 opciones, máximo 1 correcta; cada opción puede sumar a una escala (elección forzada). Reordenar y eliminar. | ✅ |
| HU-06 | Como evaluador quiero **pegar el texto de una prueba en papel** para no escribir pregunta por pregunta. | Una pregunta por línea; la numeración se quita sola; `[R]` asigna escala, `[-R]` inversa; en opción única y selección múltiple las opciones van con letra y `*` marca la correcta (varias en selección múltiple); en Sí/No y Likert, `*B` al final marca la opción correcta («B…» = Bien); `E.1` inicia un ejemplo y `>` su explicación. Muestra cuántas preguntas detectó y los errores con n.º de línea antes de agregar. | ✅ |
| HU-07 | Como evaluador quiero **ver una prueba completa con su clave** de respuestas. | Muestra datos, escalas, secciones, preguntas, escala de cada pregunta y respuesta correcta. | ✅ |
| HU-08 | Como evaluador quiero **editar una prueba**. | Mismas reglas que al crear. Aviso si hay cambios sin guardar al salir. Si está publicada, avisa que afecta a las próximas aplicaciones y no permite dejarla sin preguntas. | ✅ |
| HU-09 | Como evaluador quiero **duplicar una prueba** para hacer variantes (p. ej. versión corta para grupos). | Copia completa en borrador con «(copia)» en el nombre. | ✅ |
| HU-10 | Como evaluador quiero **publicar una prueba** para indicar que está lista para aplicarse. | Solo si tiene al menos una sección y ninguna sección vacía. Se puede volver a borrador. | ✅ |
| HU-11 | Como evaluador quiero **archivar una prueba** que ya no se usa sin perder nada. | Pide confirmación; sale de la lista de activas; se puede restaurar (vuelve como borrador). | ✅ |
| HU-12 | Como evaluador quiero **eliminar un borrador** que creé por error. | Solo borradores; pide confirmación; es definitivo. Las publicadas se archivan. | ✅ |
| HU-13 | Como evaluador quiero **exportar e importar pruebas** como archivo para respaldarlas o pasarlas a otra computadora. | Exporta un `.json`; al importar se valida y se crea como borrador; si el archivo no es válido, dice por qué. | ✅ |
| HU-39 | Como evaluador quiero una sección de **selección múltiple** (PMA espacial) para que el evaluado marque todas las opciones correctas. | Mínimo 2 opciones y al menos 1 correcta. Cada correcta marcada es un acierto y cada incorrecta marcada, un error. | ✅ |
| HU-40 | Como evaluador quiero una sección de **lista de palabras** (PMA fluidez) con **conteo asistido**. | Una palabra por renglón. Letra fija en la sección o dictada por el examinador al aplicar. Cuenta las que empiezan con la letra (sin tildes; la ñ es otra letra), descarta repetidas, y el evaluador anula las inválidas. | ✅ |
| HU-41 | Como evaluador quiero **ejemplos de práctica** en cada sección, con su respuesta y explicación. | Se numeran E1, E2…; el evaluado los resuelve y comprueba antes de que empiece el cronómetro; no puntúan ni cuentan como preguntas. | ✅ |
| HU-42 | Como evaluador quiero definir la **fórmula del puntaje bruto** de cada escala. | P.B. = aciertos − resta × errores (0 = solo aciertos; 1 = aciertos − errores). Sin responder no es error. El resultado muestra aciertos, errores y la fórmula. | ✅ |
| HU-14 | Como evaluador quiero **ver la prueba como la verá el evaluado** para revisar que esté bien cargada. | Recorre secciones con sus instrucciones y cronómetro; no guarda respuestas; al final muestra puntaje por escala y aciertos para verificar la clave. | ✅ |

## Épica 2 · Aplicación de pruebas — MVP 2

| ID | Historia | Criterios de aceptación | Estado |
|---|---|---|---|
| HU-15 | Como evaluador quiero **armar una sesión** con una o varias pruebas publicadas (batería). | Elegir pruebas y su orden; modalidad individual o grupal; fecha y hora de apertura y cierre. | ⏳ |
| HU-16 | Como evaluador quiero **un código y un QR** por sesión grupal para que los estudiantes entren desde su celular. | Código corto y QR imprimible/proyectable; abrir y cerrar la sesión manualmente. | ⏳ |
| HU-17 | Como evaluado quiero **entrar con el código** y mis datos básicos. | Nombre, CI o código, edad, colegio y curso; sin crear cuenta. | ⏳ |
| HU-18 | Como evaluado quiero **saber para qué es la evaluación** y dar mi consentimiento. | Texto de consentimiento antes de empezar; si es menor de 18, registrar autorización del tutor (Ley 548). | ⏳ |
| HU-19 | Como evaluado quiero **rendir la prueba desde el celular** sin perder respuestas si se corta el internet. | Cada respuesta se guarda al marcarla; al volver a entrar continúa donde quedó. | ⏳ |
| HU-20 | Como evaluado quiero **ver el tiempo que me queda** en las secciones con tiempo. | Cronómetro visible; al terminar el tiempo se bloquean las respuestas y pasa a la siguiente sección. **En sesiones grupales, el evaluador da inicio a cada sección para todos** y el tiempo corre desde ese momento (PMA). | ⏳ |
| HU-21 | Como evaluador quiero **ver en vivo** quién empezó y quién terminó en una sesión grupal. | Lista de participantes con estado (no inició / en curso / terminó). | ⏳ |

## Épica 3 · Resultados — MVP 2

| ID | Historia | Criterios de aceptación | Estado |
|---|---|---|---|
| HU-22 | Como evaluador quiero que **la plataforma califique sola** al terminar la prueba. | Puntaje bruto por escala y aciertos, con la misma lógica que la vista previa (ya implementada y probada). | ⏳ |
| HU-23 | Como evaluador quiero **revisar las respuestas abiertas** (FODA, proyecto de vida). | Quedan marcadas como pendientes de revisión con un espacio para mis notas. | ⏳ |
| HU-24 | Como evaluador quiero **ver los resultados de toda una sesión** y descargarlos. | Tabla con todos los participantes y sus puntajes; exportar a Excel. | ⏳ |
| HU-25 | Como evaluador quiero **ver la hoja de respuestas** de un evaluado para auditar la corrección. | Cada pregunta con la respuesta elegida y si era correcta. | ⏳ |

## Épica 4 · Acceso y pruebas avanzadas — Fase 3

| ID | Historia | Estado |
|---|---|---|
| HU-26 | Como administrador quiero **gestionar usuarios evaluadores** con login, para que solo el personal del Gabinete edite pruebas y vea resultados. | ⏳ |
| HU-27 | Como evaluador quiero **cargar baremos** (puntaje bruto → percentil o categoría, por edad/grupo) para el PMA, IPPR, etc. | ⏳ |
| HU-28 | Como evaluador quiero **reglas de perfil** (código Holland de 3 letras, tipo caracterológico por combinación de factores). | ⏳ |
| HU-29 | Como evaluador quiero **poner imágenes** en preguntas y opciones (PMA espacial). PNG, JPG, WEBP o GIF de hasta 1 MB, subidas o pegadas con Ctrl+V; se exportan dentro del archivo de la prueba. | ✅ |
| HU-30 | Como evaluado quiero **subir la foto de un dibujo** (DFH) para que el evaluador lo analice. | ⏳ |
| HU-31 | Como evaluador quiero que **editar una prueba ya aplicada cree una versión nueva**, para que los resultados anteriores no cambien. | ⏳ |

## Épica 5 · Expedientes e informes — Fase 4 (objetivo específico 3)

| ID | Historia | Estado |
|---|---|---|
| HU-32 | Como evaluador quiero un **expediente por orientado** con sus datos, sesiones, resultados y notas de entrevista. | ⏳ |
| HU-33 | Como evaluador quiero **generar el informe vocacional** desde una plantilla con los resultados ya insertados, y redactar la interpretación y recomendaciones. Exportar a PDF. | ⏳ |
| HU-34 | Como evaluado quiero **ver mi informe** cuando el evaluador lo libere. | ⏳ |

## Épica 6 · Información profesiográfica y seguimiento — Fase 5 (objetivo específico 4)

| ID | Historia | Estado |
|---|---|---|
| HU-35 | Como evaluador quiero **mantener un catálogo de carreras** (descripción, perfiles, plan de estudios, duración, instituciones, requisitos, campo laboral). | ⏳ |
| HU-36 | Como evaluador quiero **vincular carreras al informe** de cada orientado. | ⏳ |
| HU-37 | Como evaluado quiero **consultar las carreras recomendadas**. | ⏳ |
| HU-38 | Como evaluado quiero **enviar mensajes al orientador** (pedido de E1 en el diagnóstico). | ⏳ |

## Fuera de alcance por ahora

- Importar desde plantilla Excel (la carga rápida cubre esa necesidad; se retoma si no alcanza).
- Recomendación automática de carreras: la plataforma calcula, el profesional interpreta.
- Cargar pruebas con derechos de autor sin autorización del Gabinete.
