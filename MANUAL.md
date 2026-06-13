# Manual de uso — Laboral Forge · Promptpal

Constructor visual de prompts para LLMs. Armás prompts con estructura, los puntuás, los guardás y los compartís. Todo corre en tu navegador, sin backend y sin costos.

App en vivo: **https://martinmunozhr.github.io/promptpal/**

---

## 1. Para qué sirve

Promptpal te arma prompts bien estructurados eligiendo un **framework** (una receta de campos probada) en lugar de escribir el prompt de cero. Mientras completás los campos, ves el resultado en tiempo real, un puntaje de calidad, y lo copiás listo para pegar en Claude, Gemini, ChatGPT o el modelo que uses.

Tres cosas que vas a hacer siempre:

1. **Elegís un framework** arriba a la izquierda.
2. **Completás los campos.** El preview de la derecha se actualiza solo.
3. **Copiás** con el botón "Copiar" (o `⌘/Ctrl + Enter`).

---

## 2. Los frameworks

Cada framework es una estructura distinta según lo que necesites:

| Framework | Cuándo usarlo |
|---|---|
| **RTF** | Lo más rápido. Rol · Tarea · Formato. Para pedidos directos. |
| **CRISPE** | Cuando querés afinar el rol, el contexto del usuario y la personalidad de la respuesta. |
| **RISEN** | Tareas con pasos definidos y un objetivo final claro. |
| **CO-STAR** | Contenido y copy: contexto, objetivo, estilo, tono, audiencia, formato. |
| **Chain of Thought** | Problemas que requieren que el modelo razone paso a paso. |
| **Relay Gemini→Claude** | Flujo de coding/arquitectura en 2 pasos. Ver sección 4. |
| **Custom** | Campos libres, los armás vos. |
| **Imagen** | Prompts para Midjourney, DALL-E, Stable Diffusion, Flux, Ideogram. |

El botón **Limpiar** vacía los campos sin cambiar de framework.

---

## 3. Modificadores

Debajo de los campos hay **chips** que agregan instrucciones extra al prompt: "Paso a paso", "Con ejemplos", "Límite de palabras", "En español", "Bloques de código", etc. Hacés clic y se suman al final del prompt. Algunos (como el límite de palabras) tienen un campo para el valor.

Hay un grupo pensado para coding: **Citá docs oficiales**, **Formato ADR**, **Diagrama Mermaid**, **Plan por fases**, **Sin código (solo diseño)**, **Tests primero**, **Archivo por archivo**.

---

## 4. Relay Gemini → Claude (el flujo de coding)

Este framework está hecho para combinar dos modelos en un solo flujo de trabajo de desarrollo, arquitectura, refactor, debug o migración:

- **Gemini investiga y diseña.** Aprovechás su ventana de 1M tokens y el grounding con Google Search para cargar docs + el repo y producir un **artefacto** (un spec, un ADR, un plan por fases). Todavía no escribe código.
- **Claude / Claude Code ejecuta.** Le pasás el artefacto de Gemini y lo implementa fase por fase.

### Cómo se usa

1. Elegí el framework **Relay Gemini→Claude** (o cargá una plantilla de la categoría "Relay Gemini→Claude": arquitectura, refactor, debug, migración).
2. Completá los campos: objetivo, contexto del repo, qué Gem/modo de Gemini usás, la tarea para Gemini, el artefacto que querés, y la tarea para Claude Code.
3. Copiá. El prompt sale dividido en dos bloques:
   - **PASO 1 · Prompt para Gemini** → pegalo en Gemini.
   - **PASO 2 · Prompt para Claude / Claude Code** → pegá la salida de Gemini en el bloque marcado `[ ⬇ PEGÁ ACÁ LA SALIDA DE GEMINI ⬇ ]` y pasá todo a Claude Code.

Es un relevo: el contexto y las restricciones viajan completos del paso 1 al paso 2, así Claude arranca con todo lo que Gemini descubrió.

---

## 5. Plantillas, historial y favoritos

Barra lateral izquierda (íconos):

- **Plantillas** (`⌘/Ctrl + K`) — ejemplos pre-armados por categoría. Hacés clic y se cargan los campos. Reemplazá los `[PLACEHOLDERS]` con tus datos.
- **Historial** — cada prompt que guardás queda acá. Marcás favoritos con la estrella.

Para guardar: botón **⌘S · Guardar en historial** (o `⌘/Ctrl + S`).

---

## 6. Calidad del prompt

A la derecha, debajo del preview, hay un **puntaje de calidad (0-100)**. Es una heurística que chequea si el prompt tiene rol, tarea clara, contexto, formato de salida, restricciones y suficiente detalle. Sirve de guía rápida; verde es buena señal, no una garantía.

---

## 7. Compartir y exportar

En la barra del preview (arriba a la derecha):

- **Copiar** — el prompt al portapapeles.
- **Link compartible** (ícono de cadena) — genera una URL que lleva tu prompt completo codificado. Quien la abra ve el mismo prompt cargado. Ideal para pasarle un prompt al equipo.
- **Descargar .md** y **.json** — para guardar el prompt como archivo.

---

## 8. Conectar tu API (opcional, BYOK)

El panel **AI Assistant** te deja correr el prompt directo desde la app si ponés tu propia API key ("Bring Your Own Key"). La key se guarda **solo en tu navegador** (localStorage), nunca pasa por un servidor. Soporta Anthropic, OpenAI, Gemini, Grok y Azure.

Armar y copiar prompts funciona sin ninguna key. La key solo hace falta para las funciones que llaman al modelo desde la app.

---

## 9. Atajos de teclado

| Atajo | Acción |
|---|---|
| `⌘/Ctrl + K` | Abrir búsqueda de plantillas |
| `⌘/Ctrl + Enter` | Copiar el prompt |
| `⌘/Ctrl + S` | Guardar en historial |

---

## 10. Correr en local

```bash
git clone https://github.com/martinmunozhr/promptpal.git
cd promptpal
npm install
npm run dev
```

Queda en `http://localhost:5173/promptpal/`. Para build de producción: `npm run build`.
