import type { FrameworkId, PromptFields, CustomField, ActiveModifier } from '../types'

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export function downloadAsMarkdown(prompt: string, framework: FrameworkId): void {
  const content = `# Prompt — Framework: ${framework.toUpperCase()}\n\n${prompt}\n\n---\n_Generado con Laboral Forge — Promptpal_`
  download(content, `prompt-${Date.now()}.md`, 'text/markdown')
}

export function downloadAsJSON(
  prompt: string,
  framework: FrameworkId,
  fields: PromptFields,
  customFields: CustomField[],
  activeModifiers: ActiveModifier[]
): void {
  const data = {
    prompt,
    framework,
    fields,
    customFields,
    activeModifiers,
    generatedAt: new Date().toISOString(),
    generatedBy: 'Laboral Forge — Promptpal',
  }
  download(JSON.stringify(data, null, 2), `prompt-${Date.now()}.json`, 'application/json')
}

export function generateShareLink(
  framework: FrameworkId,
  fields: PromptFields,
  customFields: CustomField[],
  activeModifiers: ActiveModifier[]
): string {
  const payload = { fw: framework, f: fields, cf: customFields, am: activeModifiers }
  const encoded = btoa(encodeURIComponent(JSON.stringify(payload)))
  const base = window.location.origin + window.location.pathname
  return `${base}?share=${encoded}`
}

export function parseShareLink(search: string): {
  framework?: FrameworkId
  fields?: PromptFields
  customFields?: CustomField[]
  activeModifiers?: ActiveModifier[]
} | null {
  try {
    const params = new URLSearchParams(search)
    const share = params.get('share')
    if (!share) return null
    const payload = JSON.parse(decodeURIComponent(atob(share)))
    return {
      framework: payload.fw,
      fields: payload.f,
      customFields: payload.cf,
      activeModifiers: payload.am,
    }
  } catch {
    return null
  }
}

function download(content: string, filename: string, type: string): void {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
