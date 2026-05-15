import type { FrameworkId, PromptFields, CustomField, ActiveModifier } from '../types'
import { FRAMEWORKS } from '../data/frameworks'
import { MODIFIERS } from '../data/modifiers'

export function assemblePrompt(
  frameworkId: FrameworkId,
  fields: PromptFields,
  customFields: CustomField[],
  activeModifiers: ActiveModifier[]
): string {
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
