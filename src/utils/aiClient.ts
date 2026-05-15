const API_URL = 'https://api.anthropic.com/v1/messages'
const DEFAULT_MODEL = 'claude-sonnet-4-5'

interface AnthropicMessage {
  role: 'user' | 'assistant'
  content: string
}

async function callAnthropic(apiKey: string, model: string, messages: AnthropicMessage[]): Promise<string> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: model || DEFAULT_MODEL,
      max_tokens: 2048,
      messages,
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message ?? `Error ${response.status}`)
  }

  const data = await response.json()
  return data.content[0]?.text ?? ''
}

export async function improvePrompt(apiKey: string, model: string, prompt: string): Promise<string> {
  return callAnthropic(apiKey, model, [
    {
      role: 'user',
      content: `Sos un experto en prompt engineering. Mejorá el siguiente prompt para que sea más claro, específico y efectivo. Devolvé SOLO el prompt mejorado, sin explicaciones previas ni comentarios al final.

PROMPT ORIGINAL:
${prompt}`,
    },
  ])
}

export async function suggestImprovements(apiKey: string, model: string, prompt: string): Promise<string> {
  return callAnthropic(apiKey, model, [
    {
      role: 'user',
      content: `Analizá el siguiente prompt como si fueras un experto en prompt engineering. Identificá qué le falta, qué podría ser más claro y cómo podría mejorar. Sé específico y constructivo.

PROMPT:
${prompt}

Respondé con:
**Lo que está bien:**
- ...

**Lo que le falta:**
- ...

**Sugerencias específicas:**
- ...`,
    },
  ])
}

export async function generateFewShot(apiKey: string, model: string, prompt: string): Promise<string> {
  return callAnthropic(apiKey, model, [
    {
      role: 'user',
      content: `Dado el siguiente prompt, generá 2-3 ejemplos few-shot (pares input/output) que podrían incluirse para mejorar la calidad de las respuestas del modelo.

PROMPT:
${prompt}

Formatá los ejemplos así:
**Ejemplo 1:**
Input: ...
Output: ...

**Ejemplo 2:**
Input: ...
Output: ...`,
    },
  ])
}
