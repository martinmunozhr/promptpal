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

// ─── Modifiers → bloque de texto ───────────────────────────────────────────────

function assembleModifierBlock(activeModifiers: ActiveModifier[]): string {
  if (activeModifiers.length === 0) return ''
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
  if (modifierTexts.length === 0) return ''
  return `**Instrucciones adicionales:**\n${modifierTexts.map(t => `- ${t}`).join('\n')}`
}

// ─── Relay Gemini → Claude Code ────────────────────────────────────────────────
// Genera un prompt de 2 pasos: PASO 1 para pegar en Gemini (investiga/diseña
// aprovechando su 1M context + grounding), PASO 2 para pasar a Claude Code con
// el artefacto que devuelve Gemini.

function assembleRelayPrompt(fields: PromptFields, activeModifiers: ActiveModifier[]): string {
  const f = (k: string) => fields[k]?.trim() || ''
  const objetivo = f('objetivo')
  const repoContext = f('repoContext')
  const geminiGem = f('geminiGem')
  const geminiTask = f('geminiTask')
  const artifact = f('artifact')
  const claudeTask = f('claudeTask')
  const constraints = f('constraints')

  // Sin objetivo ni tareas no hay prompt útil todavía.
  if (!objetivo && !geminiTask && !claudeTask) return ''

  const out: string[] = []
  out.push('# RELAY DE TRABAJO — Gemini → Claude Code')

  if (objetivo) out.push(`## Objetivo\n${objetivo}`)

  // ── PASO 1 — Gemini ──
  const step1: string[] = []
  step1.push('---\n\n## PASO 1 · Prompt para Gemini')
  step1.push(
    geminiGem
      ? `> Pegá esto en Gemini. Setup: ${geminiGem}`
      : '> Pegá esto en Gemini. Aprovechá la ventana de 1M tokens y activá Google Search grounding.'
  )
  if (repoContext) step1.push(`**Contexto del proyecto:**\n${repoContext}`)
  if (geminiTask) step1.push(`**Tu tarea (investigá y diseñá, todavía no escribas código):**\n${geminiTask}`)
  if (artifact) step1.push(`**Entregá un único artefacto con este formato:**\n${artifact}`)
  if (constraints) step1.push(`**Restricciones a respetar en el diseño:**\n${constraints}`)
  out.push(step1.join('\n\n'))

  // ── PASO 2 — Claude Code ──
  const step2: string[] = []
  step2.push('---\n\n## PASO 2 · Prompt para Claude / Claude Code')
  step2.push('> Cuando Gemini te devuelva el artefacto, pegalo en el bloque de abajo y pasá todo esto a Claude Code.')
  if (repoContext) step2.push(`**Contexto del proyecto:**\n${repoContext}`)
  step2.push('**Artefacto de diseño/investigación (salida de Gemini):**\n```\n[ ⬇ PEGÁ ACÁ LA SALIDA DE GEMINI ⬇ ]\n```')
  if (claudeTask) step2.push(`**Tu tarea (ejecutá):**\n${claudeTask}`)
  if (constraints) step2.push(`**Restricciones:**\n${constraints}`)
  const mods = assembleModifierBlock(activeModifiers)
  if (mods) step2.push(mods)
  out.push(step2.join('\n\n'))

  return out.join('\n\n')
}

// ─── Main assembler ───────────────────────────────────────────────────────────

export function assemblePrompt(
  frameworkId: FrameworkId,
  fields: PromptFields,
  customFields: CustomField[],
  activeModifiers: ActiveModifier[]
): string {
  if (frameworkId === 'image') return assembleImagePrompt(fields)
  if (frameworkId === 'relay') return assembleRelayPrompt(fields, activeModifiers)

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

  const modBlock = assembleModifierBlock(activeModifiers)
  if (modBlock) parts.push(modBlock)

  return parts.join('\n\n')
}
