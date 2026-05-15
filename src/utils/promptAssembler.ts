import type { FrameworkId, PromptFields, CustomField, ActiveModifier } from '../types'
import { FRAMEWORKS } from '../data/frameworks'
import { MODIFIERS } from '../data/modifiers'

// ─── Image prompt assembly ────────────────────────────────────────────────────

function assembleImagePrompt(fields: PromptFields): string {
  const model = fields['imageModel'] || 'midjourney'
  const f = (k: string) => fields[k]?.trim() || ''

  const subject = f('subject')
  const style = f('style')
  const lighting = f('lighting')
  const composition = f('composition')
  const mood = f('mood')
  const colorPalette = f('colorPalette')
  const details = f('details')
  const negative = f('negativePrompt')

  if (!subject) return ''

  if (model === 'midjourney') {
    const descriptors = [subject, style, lighting, composition, mood, colorPalette, details]
      .filter(Boolean).join(', ')
    const params: string[] = []
    if (f('mjAspectRatio')) params.push(`--ar ${f('mjAspectRatio')}`)
    if (f('mjVersion')) params.push(`--v ${f('mjVersion')}`)
    if (f('mjQuality')) params.push(`--q ${f('mjQuality')}`)
    if (f('mjStylize')) params.push(`--stylize ${f('mjStylize')}`)
    if (f('mjStyle')) params.push(`--style ${f('mjStyle')}`)
    return [descriptors, ...params].filter(Boolean).join(' ')
  }

  if (model === 'dalle') {
    const parts: string[] = []
    if (subject) parts.push(subject)
    if (style) parts.push(`Estilo: ${style}`)
    if (lighting) parts.push(`Iluminación: ${lighting}`)
    if (composition) parts.push(`Composición: ${composition}`)
    if (mood) parts.push(`Atmósfera: ${mood}`)
    if (colorPalette) parts.push(`Paleta de colores: ${colorPalette}`)
    if (details) parts.push(details)
    return parts.join('. ')
  }

  if (model === 'stablediffusion' || model === 'flux') {
    const positive = [subject, style, lighting, composition, mood, colorPalette, details,
      'masterpiece, best quality, highly detailed']
      .filter(Boolean).join(', ')
    const negBlock = negative
      ? `Negative prompt: ${negative}`
      : 'Negative prompt: worst quality, low quality, blurry, deformed, ugly'
    const params: string[] = []
    if (f('sdSteps')) params.push(`Steps: ${f('sdSteps')}`)
    if (f('sdCfg')) params.push(`CFG Scale: ${f('sdCfg')}`)
    if (f('sdSampler')) params.push(`Sampler: ${f('sdSampler')}`)
    if (f('sdAspect')) params.push(`Aspect: ${f('sdAspect')}`)
    return [positive, negBlock, params.join(', ')].filter(Boolean).join('\n')
  }

  if (model === 'ideogram') {
    const parts: string[] = []
    if (subject) parts.push(subject)
    if (style) parts.push(`in the style of ${style}`)
    if (mood) parts.push(mood)
    if (lighting) parts.push(lighting)
    if (details) parts.push(details)
    const styleType = f('ideogramStyle')
    return parts.filter(Boolean).join(', ') + (styleType ? `\nStyle type: ${styleType}` : '')
  }

  return subject
}

// ─── Main assembler ───────────────────────────────────────────────────────────

export function assemblePrompt(
  frameworkId: FrameworkId,
  fields: PromptFields,
  customFields: CustomField[],
  activeModifiers: ActiveModifier[]
): string {
  if (frameworkId === 'image') return assembleImagePrompt(fields)

  const framework = FRAMEWORKS.find(f => f.id === frameworkId)
  if (!framework) return ''

  const parts: string[] = []

  if (frameworkId === 'custom') {
    for (const field of customFields) {
      if (field.label.trim() && field.value.trim()) {
        parts.push(`**${field.label}:**\n${field.value}`)
      }
    }
  } else {
    for (const fieldDef of framework.fields) {
      const value = fields[fieldDef.key]?.trim()
      if (value) {
        parts.push(`**${fieldDef.label}:**\n${value}`)
      }
    }
  }

  if (activeModifiers.length > 0) {
    const modifierTexts = activeModifiers
      .map(am => {
        const mod = MODIFIERS.find(m => m.id === am.id)
        if (!mod) return null
        let text = mod.text
        if (mod.hasInput && am.inputValue) {
          text = text.replace('{input}', am.inputValue)
        }
        return text
      })
      .filter((t): t is string => t !== null)

    if (modifierTexts.length > 0) {
      parts.push(`**Instrucciones adicionales:**\n${modifierTexts.map(t => `- ${t}`).join('\n')}`)
    }
  }

  return parts.join('\n\n')
}
