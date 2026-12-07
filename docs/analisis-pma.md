# Análisis del PMA-R para digitalizarlo en la plataforma

Fuente: `docs/tex/O.v. PMA-CUADERNILLO oficial.pdf` (11 págs.) y `docs/tex/O.v. PMA-HOJA DE RESPUESTAS oficial2.pdf` (2 págs.), versión del Proyecto de Orientación Educativa y Vocacional (UMSS).

## 1. Estructura de la prueba

Instrucciones generales: 5 pruebas; se responde en la hoja de respuestas marcando con «/»; cada prueba empieza **cuando el examinador da la señal**.

| Factor | Qué mide | Preguntas | Formato de cada pregunta | Respuesta | Tiempo | Ejemplos |
|---|---|---|---|---|---|---|
| **V** Verbal | Sinónimos | 50 | Palabra clave + 4 palabras | Una letra (A–D) | 4 min | 5 (E.1–E.5) |
| **E** Espacial | Rotación de figuras | 20 | Figura modelo + 6 figuras (dibujos) | **Todas** las figuras iguales al modelo (1–6, puede haber varias) | 5 min | 4 (E.1–E.4) |
| **R** Razonamiento | Series de letras | 30 | Serie («a a b c c d e e f g g …») | Una letra entre 6 propias de cada pregunta | 6 min | 6 (E.1–E.6) |
| **N** Numérico | Sumas | 70 | Cuatro sumandos + un resultado | Bien (B) o Mal (M) | 6 min | 5 (E.1–E.5) |
| **F** Fluidez | Fluidez verbal | hasta 72 renglones | El examinador dicta una letra | Lista de palabras que empiecen con esa letra (sin aumentativos ni diminutivos) | 5 min | lista de ejemplo |

La hoja de respuestas tiene un casillero **P.B.** (puntaje bruto) por factor: hoy se calcula a mano.

## 2. Qué ya soporta la plataforma y qué no

| Factor | Con lo que ya existe | Qué falta |
|---|---|---|
| **V** | ✅ Sección de opción única, 4 opciones, respuesta correcta, tiempo 4 min. Se carga con la carga rápida. | Nada para cargarla. |
| **R** | ✅ Opción única con 6 opciones propias por pregunta (las letras de la hoja de respuestas), tiempo 6 min. | Nada para cargarla. |
| **N** | ⚠️ Funciona como opción única con dos opciones (Bien/Mal) en cada pregunta, pero hay que escribir las dos opciones 70 veces. | **Respuesta correcta por pregunta en secciones de opciones comunes** (Bien/Mal o Sí/No con clave), para cargar «61 + 34 + 78 + 53 = 226 [B]» en una línea. |
| **E** | ❌ | **Imágenes** en el enunciado y en las opciones (HU-29). **Nuevo tipo de respuesta: selección múltiple** (marcar todas las correctas). |
| **F** | ⚠️ Una pregunta abierta sirve para escribir, pero no para contar. | **Respuesta tipo lista de palabras** (un renglón por palabra), la **letra se define al aplicar** (la dicta el examinador) y un **conteo asistido**: la plataforma cuenta las palabras que empiezan con la letra y descarta repetidas; el evaluador anula las inválidas. |

Necesidades que aparecen en todas las secciones:

1. **Ejemplos de práctica que no puntúan.** Cada factor tiene sus ejemplos (E.1, E.2…) con la respuesta explicada. Hoy solo pueden ir como texto en las instrucciones.
2. **Fórmula de puntaje por escala.** El P.B. no siempre es «aciertos»; en el PMA algunos factores descuentan errores (p. ej. aciertos − errores). Hoy la plataforma solo suma aciertos. **La fórmula exacta de cada factor debe salir del manual que usa el Gabinete.**
3. **Ritmo marcado por el examinador.** «Espera las instrucciones del examinador»: en una sesión grupal, el evaluador abre cada sección para todos a la vez y el cronómetro arranca en ese momento. Afecta a la Épica 2 (HU-16, HU-20, HU-21).
4. **Baremos.** Con el P.B. se consulta una tabla para obtener el percentil o la categoría (HU-27). Las tablas no están en estos PDF.

## 3. Lo que falta conseguir del Gabinete

- **Clave de respuestas oficial**: la hoja de respuestas está en blanco. Las claves de V, R y N se pueden deducir (N se puede calcular sumando), pero **deben validarse contra la plantilla oficial** antes de usarse. La de E requiere la plantilla oficial.
- **Fórmula del P.B. de cada factor** y **baremos** que usan.
- **Autorización para digitalizar** el PMA-R (instrumento con editorial; el propio proyecto de grado lo señala en 1.2.6 y 2.2.6).
- Las **imágenes del factor E** en buena resolución (escaneo de cada figura o de cada fila).

## 4. Cambios propuestos a las historias de usuario

Para revisar antes de pasarlos a [historias-usuario.md](historias-usuario.md):

| ID | Historia | Para |
|---|---|---|
| HU-05 (ampliar) | En secciones de opciones comunes, poder marcar la **respuesta correcta de cada pregunta**; en la carga rápida, `[B]` o `[M]` al final de la línea. | N |
| HU-29 (adelantar) | **Imágenes** en enunciados y opciones. | E |
| HU-39 (nueva) | Tipo de respuesta **selección múltiple**: el evaluado marca todas las opciones que considere correctas. | E |
| HU-40 (nueva) | Tipo de respuesta **lista de palabras** con letra definida al aplicar y **conteo asistido** revisable por el evaluador. | F |
| HU-41 (nueva) | **Ejemplos de práctica** por sección, con su respuesta y explicación, que no puntúan. | Todos |
| HU-42 (nueva) | **Fórmula de puntaje bruto por escala**: aciertos, aciertos − errores u otra que indique el manual. | V, E, N |
| HU-20 (ampliar) | En sesiones grupales, **el evaluador da inicio a cada sección** para todos y el tiempo corre desde ese momento. | Todos |
