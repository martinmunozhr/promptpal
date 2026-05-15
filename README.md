# PromptForge ⚡

**Constructor visual de prompts para LLMs** — sin backend, sin costos, 100% en tu browser.

> Armá prompts profesionales con frameworks probados, modificadores rápidos, calidad heurística y biblioteca de plantillas. La IA es opcional y siempre BYOK.

---

## Features

### Core (sin IA, sin costo)

- **6 frameworks de prompting** con campos dinámicos: RTF, CRISPE, RISEN, CO-STAR, Chain of Thought y Custom (campos libres)
- **Preview en vivo** — panel lateral con el prompt ensamblado en tiempo real
- **12 plantillas pre-armadas** por caso de uso: blog post SEO, análisis de código, resumen de documento, brainstorming, traducción, email profesional, debugging, copy publicitario, plan de estudio, entrevista, code review y prompt para imágenes
- **18 modificadores rápidos** como chips clicables: "paso a paso", "con ejemplos", "límite de palabras", "tono formal/casual", "pros y contras", y más
- **Quality score (0–100)** heurístico con checklist visual: rol definido, tarea clara, contexto presente, formato especificado, restricciones
- **Historial y favoritos** en localStorage con búsqueda por texto y filtro de favoritos
- **Exportar**: copiar al portapapeles, descargar como `.md` o `.json`, generar link compartible (prompt encodeado en query string)

### Opciones IA — BYOK (Bring Your Own Key)

- Panel colapsable "Asistente IA" donde pegás tu API key de Anthropic
- Acciones: **Mejorar prompt** · **Qué le falta** · **Generar ejemplos few-shot**
- La key vive **solo en tu localStorage** — nunca toca un servidor intermediario

### UX

- Dark mode por defecto, toggle a light
- Layout responsive con sidebars colapsables
- Atajos de teclado:

  | Atajo | Acción |
  |-------|--------|
  | `⌘K` / `Ctrl+K` | Buscador de plantillas |
  | `⌘↵` / `Ctrl+Enter` | Copiar prompt |
  | `⌘S` / `Ctrl+S` | Guardar en historial |

---

## Correr local

```bash
npm install
npm run dev
```

Abre en `http://localhost:5173`

## Build de producción

```bash
npm run build
# Los archivos quedan en /dist
```

---

## Deploy en GitHub Pages

El repo incluye un workflow de GitHub Actions (`.github/workflows/deploy.yml`) que buildea y deploya automáticamente a GitHub Pages en cada push a `main`.

Para activarlo:
1. Ve a **Settings → Pages**
2. En **Source**, seleccioná **GitHub Actions**
3. El próximo push a `main` dispara el deploy automáticamente

La `base` de Vite está configurada en `vite.config.ts` como `/prompt-forge/` para que los assets funcionen correctamente bajo la ruta de GitHub Pages.

---

## BYOK — Tu API key nunca sale del browser

Cuando configurás una API key de Anthropic en el panel "Asistente IA":

- Se guarda **únicamente en `localStorage`** de tu browser
- Las llamadas van **directamente a `api.anthropic.com`** desde tu browser usando el header `anthropic-dangerous-direct-browser-access: true`
- **No existe ningún servidor intermediario** — este proyecto es 100% frontend estático
- Podés borrar la key en cualquier momento con el botón "Borrar key"
- Siempre revisá el usage en tu [dashboard de Anthropic](https://console.anthropic.com/)

---

## Decisiones de diseño

- **Sin backend**: toda la lógica corre en el cliente. Reduce complejidad y costos a cero.
- **localStorage para persistencia**: simple, sin dependencias, funciona offline.
- **Quality score heurístico**: no usa IA — evalúa presencia de secciones clave mediante keywords y longitud.
- **Modelo por defecto**: `claude-sonnet-4-5` (buen balance costo/calidad para tareas de prompting).
- **Base de Vite**: `/prompt-forge/` hardcodeada para GitHub Pages. Si deployás en otro dominio, cambiala en `vite.config.ts`.

---

## Stack

- Vite + React + TypeScript
- Tailwind CSS v3
- lucide-react (iconos)
- clsx (utilidad de clases)
- Sin backend · Sin base de datos · Sin auth

---

_Generado con [Claude Code](https://claude.ai/code)_
