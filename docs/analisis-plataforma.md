# Análisis para la plataforma de pruebas del Gabinete Psicopedagógico (UMSS)

Documento base para el desarrollo. Sale del análisis de [tex/proyecto-grado.tex](tex/proyecto-grado.tex): el diagnóstico (cap. 3), el marco teórico (cap. 2) y los objetivos (4.4).

## 1. El problema, en términos de software

Hoy todo el ciclo es en papel:

```
imprimir cuadernillos → aplicar (individual o grupal) → corregir a mano con claves
→ contar y calcular puntajes → consultar tablas/baremos → redactar informe → entregar
```

Dolores confirmados en las entrevistas (tablas 3, 4 y 7 del documento):

| Dolor | Evidencia | Qué lo resuelve en la plataforma |
|---|---|---|
| Impresión y deterioro de cuadernillos (los estudiantes escriben en ellos) | Tabla 3, E3 | Aplicación en pantalla |
| Corrección manual: ~30 min por prueba, cansancio, errores | Tabla 4, E2 y E3 | Calificación automática con clave y reglas de puntuación |
| Grupos grandes en unidades educativas con poco tiempo | Tablas 1 y 3 | Sesiones grupales con código de acceso |
| Informes lentos de armar | Tabla 5 | Resultados organizados por orientado y generación de informe |
| Información de carreras escasa y desactualizada | Tabla 6 | Catálogo profesiográfico editable |
| Acceso al informe y contacto con el orientador | Tabla 7, E1 | Portal del evaluado |

Principio repetido en todo el documento: **la plataforma calcula, el profesional interpreta**. El sistema no debe emitir "recomendaciones automáticas" de carrera; muestra puntajes y perfiles, y el evaluador escribe la conclusión.

## 2. Pruebas que usa hoy el Gabinete

Mencionadas en la tabla 2. Que el GAP no solo hace orientación vocacional (también diagnóstico de dificultades de aprendizaje, etc.) refuerza que el motor de pruebas debe ser **genérico**, no programado prueba por prueba.

| Prueba | Qué mide | Tipo de ítem | Cómo se califica | ¿Se puede autocorregir? |
|---|---|---|---|---|
| **Holland** (RIASEC) | Intereses | Sí/No o preferencia | Suma por dimensión (R, I, A, S, E, C) → código de 3 letras | Sí |
| **IPPR** | Intereses y preferencias profesionales | Escala (me gusta / indiferente / no me gusta) | Suma por área → percentil con baremo | Sí |
| **PMA** | Aptitudes (verbal, espacial, razonamiento, numérica, fluidez) | Opción múltiple con respuesta correcta; **con tiempo por subprueba** | Aciertos (a veces menos errores) por factor → baremo | Sí |
| **Cuestionario caracterológico** (Le Senne/Berger) | Carácter | Sí/No | Suma por factor (emotividad, actividad, resonancia) → combinación = tipo (colérico, sentimental, etc.) | Sí, con una regla de clasificación |
| **Inteligencias múltiples** | Perfil de inteligencias | Escala | Suma por inteligencia | Sí |
| **Inventario de intereses vocacionales** | Intereses | Escala o elección | Suma por área | Sí |
| **DFH** (Dibujo de la Figura Humana) | Personalidad/proyectivo | Dibujo | Interpretación clínica | **No**: se sube una foto/escaneo y el evaluador lo analiza |
| **FODA**, **Proyecto de vida**, **Cuestionario inicial**, **Entrevista inicial** | Complementarios | Texto abierto | Lectura del evaluador | **No**: respuesta abierta |

> **Derechos de autor.** PMA, IPPR y otras pruebas son instrumentos con editorial (el documento lo advierte en 1.1.2, 1.2.6 y 2.2.6). La plataforma **no debe traer esas pruebas cargadas**; es una herramienta donde el GAP carga los instrumentos sobre los que tiene autorización. Para demos usar pruebas propias o de dominio público.

## 3. Roles

El usuario pidió dos lados (evaluador y evaluado); el organigrama (1.4.4) sugiere separar además la administración.

| Rol | Quién es en el GAP | Puede |
|---|---|---|
| **Administrador** | Coordinador del Gabinete | Todo lo del evaluador + gestionar usuarios evaluadores, publicar pruebas para todos, ver todo |
| **Evaluador** | Auxiliar de extensión, practicantes | Crear, editar, ver, eliminar y duplicar pruebas; crear sesiones; asignar pruebas; ver y corregir resultados; escribir informes |
| **Evaluado** (orientado) | Estudiante de colegio, universitario, externo (desde 16 años) | Rendir las pruebas asignadas, ver su informe cuando el evaluador lo libere, consultar carreras |

Practicantes pueden tener permisos limitados (p. ej. no borrar pruebas publicadas) — a confirmar con el GAP.

## 4. Módulos

### 4.1 Banco de pruebas (evaluador) — CRUD

- Crear, editar, ver, **duplicar**, archivar y eliminar pruebas.
- Estado: `borrador` → `publicada` → `archivada`. Una prueba con resultados **no se borra físicamente** ni se edita su clave sin crear una nueva versión, porque cambiaría puntajes ya entregados.
- Estructura de una prueba:

```
Prueba
├─ datos: nombre, sigla, descripción, edad mínima, tipo (intereses / aptitudes / personalidad / complementario)
├─ instrucciones generales (texto + imagen)
├─ escalas/dimensiones  (ej. R, I, A, S, E, C  ·  Verbal, Espacial…)
├─ secciones / subpruebas
│   ├─ instrucciones y ejemplo de la sección
│   ├─ límite de tiempo (opcional)
│   └─ ítems
│       ├─ enunciado (texto y/o imagen)  ← PMA espacial necesita imágenes
│       ├─ tipo: opción única · opción múltiple · sí/no · escala Likert · texto abierto · subir archivo/dibujo
│       ├─ opciones (texto/imagen)
│       └─ puntuación: respuesta correcta y/o a qué escala suma cada opción y cuánto
└─ reglas de resultado
    ├─ puntaje bruto por escala (suma, aciertos, aciertos − errores)
    ├─ baremos: tabla puntaje bruto → percentil/eneatipo/categoría (por edad o grupo opcional)
    └─ reglas de perfil (ej. código Holland = 3 escalas más altas; tipo caracterológico = combinación E/A/R)
```

- **Subir pruebas**: editor visual + **carga rápida pegando texto** (un ítem por línea; las opciones se definen una vez para toda la sección). Cubre lo mismo que una plantilla Excel sin que el usuario tenga que llenar una planilla con un formato estricto. Exportar/importar la prueba en JSON sirve de respaldo y para pasar pruebas entre computadoras.

### 4.2 Aplicación de pruebas

- **Sesión**: el evaluador agrupa una o varias pruebas (una *batería*) para un orientado o un grupo.
  - Individual: se asigna a un evaluado registrado.
  - Grupal (unidades educativas): se genera un **código o QR**; los estudiantes entran desde el celular o la sala de computación, con registro mínimo (nombre, CI o código, colegio, curso, edad).
- El evaluador puede abrir/cerrar la sesión y ver en vivo quién empezó y quién terminó.
- Lado del evaluado:
  - Consentimiento informado antes de empezar (2.2.6); si es menor de 18, registrar autorización del tutor (Ley 548).
  - Instrucciones y ejemplo de práctica por sección, cronómetro cuando la sección tiene tiempo.
  - **Guardado automático** de cada respuesta (conexión inestable en colegios, 2.2.6 b) y poder retomar.
  - Diseño para celular, letra grande, una pregunta o bloque por pantalla.

### 4.3 Resultados y corrección

- Calificación automática al terminar: puntajes brutos, baremados y perfil por escala, con gráfico.
- Ítems abiertos y dibujos quedan como **pendientes de revisión** del evaluador.
- Vista por sesión grupal: tabla con todos los estudiantes, exportable a Excel.
- El evaluador puede ver la hoja de respuestas completa (para auditar la corrección).

### 4.4 Expedientes e informes (objetivo específico 3)

- Expediente por orientado: datos, sesiones, pruebas rendidas, resultados, notas de entrevista.
- Informe vocacional: plantilla con los resultados insertados automáticamente + secciones que redacta el evaluador (interpretación, recomendaciones, carreras sugeridas). Exportar a PDF.
- El evaluado ve el informe solo cuando el evaluador lo **libera**.

### 4.5 Información profesiográfica y seguimiento (objetivo específico 4)

- Catálogo de carreras editable por el GAP: descripción, perfil de ingreso/egreso, plan de estudios, duración, instituciones, requisitos, campo laboral (los campos listados en 2.1.7), etiquetado por área/código Holland.
- El evaluador vincula carreras al informe; el evaluado las consulta desde su portal.
- Mensajes simples evaluador ↔ evaluado (pedido de E1 en la tabla 7). Puede quedar para una segunda fase.

## 5. Requisitos no funcionales

- **Confidencialidad**: acceso por rol, cada evaluado solo ve lo suyo, registro de quién vio/modificó un expediente, HTTPS, contraseñas con hash. (2.2.4 y 2.2.6)
- **Exactitud de la calificación**: pruebas automatizadas que comparen la corrección de la plataforma con hojas corregidas a mano por el GAP antes de usar cada instrumento en serio.
- **Versionado de pruebas**: cada resultado queda ligado a la versión exacta de la prueba que se rindió.
- **Celular primero** y tolerante a mala conexión.
- **Bajo costo de hosting** (presupuesto universitario).

## 6. Modelo de datos inicial

```
Usuario(id, nombre, email, rol[admin|evaluador|evaluado], ...)
Orientado(id, usuario_id?, nombres, ci, fecha_nac, colegio, curso, tutor, consentimiento)
Prueba(id, nombre, sigla, tipo, estado, version, creada_por)
Escala(id, prueba_id, codigo, nombre)
Seccion(id, prueba_id, orden, titulo, instrucciones, tiempo_limite_seg)
Item(id, seccion_id, orden, tipo, enunciado, imagen)
Opcion(id, item_id, orden, texto, imagen, es_correcta)
OpcionPuntaje(opcion_id, escala_id, valor)           -- a qué escala suma cada respuesta
Baremo(id, prueba_id, escala_id, grupo, bruto_min, bruto_max, percentil, categoria)
ReglaPerfil(id, prueba_id, tipo, configuracion_json)  -- top-3 Holland, combinaciones, etc.
Sesion(id, evaluador_id, modalidad[individual|grupal], codigo_acceso, abre, cierra)
SesionPrueba(sesion_id, prueba_id, orden)
Aplicacion(id, sesion_id, prueba_id, prueba_version, orientado_id, inicio, fin, estado)
Respuesta(aplicacion_id, item_id, opcion_id?, texto?, archivo?, tiempo_ms)
Resultado(aplicacion_id, escala_id, bruto, baremado, categoria)
Informe(id, orientado_id, evaluador_id, contenido, estado[borrador|liberado], pdf)
Carrera(id, nombre, area, codigos_holland, descripcion, ...)
InformeCarrera(informe_id, carrera_id)
```

## 7. Alcance propuesto por fases

Decidido: **sin login por ahora**; el primer entregable es el CRUD de pruebas. Mientras no haya login, la app se usa solo en local (sin login, cualquiera con la URL podría borrar pruebas).

| Fase | Contenido | Por qué primero |
|---|---|---|
| **MVP 1: banco de pruebas** | CRUD de pruebas (crear, ver, editar, duplicar, archivar) · escalas · secciones con instrucciones y tiempo · ítems de opción única, sí/no, Likert y texto abierto · a qué escala suma cada opción y respuesta correcta · carga rápida de ítems pegando texto · **vista previa como evaluado** · exportar/importar la prueba como archivo JSON (respaldo) | Sin pruebas cargadas no hay nada que aplicar |
| **MVP 2: aplicación** | Sesiones con código · rendir con autoguardado y cronómetro · calificación automática (suma, aciertos) · resultados por sesión | Ataca el problema central: papel y corrección manual |
| **Fase 3** | Login y roles · baremos y reglas de perfil · imágenes en ítems · subir dibujo (DFH) · exportar resultados a Excel · versionado al editar pruebas ya aplicadas | Necesario para PMA, IPPR, caracterológico, DFH y para publicar en internet |
| **Fase 4** | Expedientes · informes con plantilla y PDF · liberar informe al evaluado | Objetivo específico 3 |
| **Fase 5** | Catálogo profesiográfico · vínculo carreras–informe · mensajes | Objetivo específico 4 |
| Opcional | Importar desde plantilla Excel | Solo si la carga pegando texto no alcanza |

Decisiones de diseño del MVP 1:
- El modelo de datos ya incluye escalas y puntaje por opción aunque la calificación se programe en el MVP 2, para no rehacer las pruebas cargadas.
- Eliminar = archivar (no se pierde nada); el borrado definitivo solo para borradores.
- Un ítem Likert o sí/no tiene sus opciones generadas automáticamente; no hay que escribirlas en cada pregunta.

## 8. Cosas a confirmar con el Gabinete

1. Lista exacta de pruebas y cuáles tienen autorización para digitalizarse.
2. Claves de corrección y baremos de cada una (en papel hoy).
3. ¿Los practicantes pueden crear/borrar pruebas o solo aplicarlas?
4. ¿En los colegios hay sala de computación o los estudiantes usan su celular?
5. ¿El evaluado necesita cuenta propia o basta con el código de la sesión grupal?
6. Formato actual del informe vocacional (para replicarlo como plantilla).
7. ¿Dónde se va a alojar? (servidor de la UMSS o servicio en la nube).
