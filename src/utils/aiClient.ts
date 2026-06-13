import type { AIProvider, ProviderSettings } from '../types'

// ─── Shared system prompt ───────────────────────────────────────────────────

const SYSTEM = 'Eres un experto en prompt engineering. Respondé siempre de forma concisa y directa.'

// ─── Provider-specific callers ──────────────────────────────────────────────

async function callAnthropic(settings: ProviderSettings, userMessage: string): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': settings.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: settings.model || 'claude-sonnet-4-6',
      max_tokens: 2048,
      system: SYSTEM,
      messages: [{ role: 'user', content: userMessage }],
    }),
  })
  if (!res.ok) {
    const e = await res.json().catch(() => ({}))
    throw new Error(e?.error?.message ?? `Anthropic error ${res.status}`)
  }
  const data = await res.json()
  return data.content[0]?.text ?? ''
}

async function callOpenAI(settings: ProviderSettings, userMessage: string): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model: settings.model || 'gpt-4o',
      max_tokens: 2048,
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: userMessage },
      ],
    }),
  })
  if (!res.ok) {
    const e = await res.json().catch(() => ({}))
    throw new Error(e?.error?.message ?? `OpenAI error ${res.status}`)
  }
  const data = await res.json()
  return data.choices[0]?.message?.content ?? ''
}

async function callGemini(settings: ProviderSettings, userMessage: string): Promise<string> {
  const model = settings.model || 'gemini-2.5-flash'
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${settings.apiKey}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
      generationConfig: { maxOutputTokens: 2048 },
    }),
  })
  if (!res.ok) {
    const e = await res.json().catch(() => ({}))
    throw new Error(e?.error?.message ?? `Gemini error ${res.status}`)
  }
  const data = await res.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
}

async function callGrok(settings: ProviderSettings, userMessage: string): Promise<string> {
  const res = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model: settings.model || 'grok-3-mini',
      max_tokens: 2048,
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: userMessage },
      ],
    }),
  })
  if (!res.ok) {
    const e = await res.json().catch(() => ({}))
    throw new Error(e?.error?.message ?? `Grok error ${res.status}`)
  }
  const data = await res.json()
  return data.choices[0]?.message?.content ?? ''
}

async function callAzure(settings: ProviderSettings, userMessage: string): Promise<string> {
  if (!settings.endpoint || !settings.deployment) {
    throw new Error('Azure requiere endpoint y deployment configurados')
  }
  const endpoint = settings.endpoint.replace(/\/$/, '')
  const url = `${endpoint}/openai/deployments/${settings.deployment}/chat/completions?api-version=2024-02-01`
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': settings.apiKey,
    },
    body: JSON.stringify({
      max_tokens: 2048,
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: userMessage },
      ],
    }),
  })
  if (!res.ok) {
    const e = await res.json().catch(() => ({}))
    throw new Error(e?.error?.message ?? `Azure error ${res.status}`)
  }
  const data = await res.json()
  return data.choices[0]?.message?.content ?? ''
}

// ─── Dispatcher ──────────────────────────────────────────────────────────────

async function call(provider: AIProvider, settings: ProviderSettings, message: string): Promise<string> {
  switch (provider) {
    case 'anthropic': return callAnthropic(settings, message)
    case 'openai': return callOpenAI(settings, message)
    case 'gemini': return callGemini(settings, message)
    case 'grok': return callGrok(settings, message)
    case 'azure': return callAzure(settings, message)
  }
}

// ─── Public actions ──────────────────────────────────────────────────────────

export async function improvePrompt(provider: AIProvider, settings: ProviderSettings, prompt: string): Promise<string> {
  return call(provider, settings, `Mejorá el siguiente prompt para que sea más claro, específico y efectivo. Devolvé SOLO el prompt mejorado, sin explicaciones.

PROMPT ORIGINAL:
${prompt}`)
}

export async function suggestImprovements(provider: AIProvider, settings: ProviderSettings, prompt: string): Promise<string> {
  return call(provider, settings, `Analizá el siguiente prompt como experto en prompt engineering. Identificá qué le falta y cómo mejorar.

PROMPT:
${prompt}

Respondé con:
**Lo que está bien:**
- ...

**Lo que le falta:**
- ...

**Sugerencias específicas:**
- ...`)
}

export async function generateFewShot(provider: AIProvider, settings: ProviderSettings, prompt: string): Promise<string> {
  return call(provider, settings, `Dado el siguiente prompt, generá 2-3 ejemplos few-shot (pares input/output) que mejoren la calidad de las respuestas.

PROMPT:
${prompt}

Formatá así:
**Ejemplo 1:**
Input: ...
Output: ...

**Ejemplo 2:**
Input: ...
Output: ...`)
}
