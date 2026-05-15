import type { FrameworkId, PromptFields, CustomField, ActiveModifier, QualityCheck } from '../types'

export function computeQuality(
  frameworkId: FrameworkId,
  fields: PromptFields,
  customFields: CustomField[],
  activeModifiers: ActiveModifier[],
  prompt: string
): { score: number; checks: QualityCheck[] } {
  const text = prompt.toLowerCase()
  const wordCount = prompt.split(/\s+/).filter(Boolean).length

  const checks: QualityCheck[] = [
    {
      id: 'role',
      label: 'Rol o persona definida',
      passed: hasRole(text, frameworkId, fields),
      weight: 20,
    },
    {
      id: 'task',
      label: 'Tarea o instrucción clara',
      passed: hasTask(text, frameworkId, fields, customFields),
      weight: 25,
    },
    {
      id: 'context',
      label: 'Contexto o background',
      passed: hasContext(text, frameworkId, fields, wordCount),
      weight: 20,
    },
    {
      id: 'format',
      label: 'Formato de salida especificado',
      passed: hasFormat(text, frameworkId, fields, activeModifiers),
      weight: 15,
    },
    {
      id: 'constraints',
      label: 'Restricciones definidas',
      passed: hasConstraints(text, activeModifiers),
      weight: 10,
    },
    {
      id: 'specificity',
      label: 'Suficientemente específico',
      passed: wordCount >= 30,
      weight: 10,
    },
  ]

  const totalWeight = checks.reduce((sum, c) => sum + c.weight, 0)
  const earnedWeight = checks.filter(c => c.passed).reduce((sum, c) => sum + c.weight, 0)
  const score = Math.round((earnedWeight / totalWeight) * 100)

  return { score, checks }
}

function hasRole(text: string, fw: FrameworkId, fields: PromptFields): boolean {
  if (fw === 'rtf' || fw === 'risen') return (fields['role']?.trim().length ?? 0) > 10
  if (fw === 'crispe') return (fields['capacity']?.trim().length ?? 0) > 10
  const roleWords = ['sos', 'eres', 'actúa', 'actua', 'imagina', 'asumí', 'experto', 'especialista', 'rol', 'persona', 'role', 'act as', 'you are']
  return roleWords.some(w => text.includes(w))
}

function hasTask(text: string, fw: FrameworkId, fields: PromptFields, customFields: CustomField[]): boolean {
  if (fw === 'rtf') return (fields['task']?.trim().length ?? 0) > 10
  if (fw === 'risen') return (fields['instructions']?.trim().length ?? 0) > 10
  if (fw === 'costar') return (fields['objective']?.trim().length ?? 0) > 10
  if (fw === 'crispe') return (fields['statement']?.trim().length ?? 0) > 10
  if (fw === 'cot') return (fields['question']?.trim().length ?? 0) > 10
  if (fw === 'custom') return customFields.some(f => f.value.trim().length > 10)
  return text.length > 50
}

function hasContext(text: string, fw: FrameworkId, fields: PromptFields, wordCount: number): boolean {
  if (fw === 'costar') return (fields['context']?.trim().length ?? 0) > 15
  if (fw === 'crispe') return (fields['insight']?.trim().length ?? 0) > 15
  if (fw === 'cot') return (fields['context']?.trim().length ?? 0) > 15
  const contextWords = ['contexto', 'context', 'background', 'situación', 'actualmente', 'tenemos', 'somos', 'empresa', 'proyecto']
  return contextWords.some(w => text.includes(w)) || wordCount >= 60
}

function hasFormat(text: string, fw: FrameworkId, fields: PromptFields, mods: ActiveModifier[]): boolean {
  if (fw === 'rtf') return (fields['format']?.trim().length ?? 0) > 10
  if (fw === 'costar') return (fields['response']?.trim().length ?? 0) > 10
  if (fw === 'cot') return (fields['outputFormat']?.trim().length ?? 0) > 10
  const formatMods = ['bullet-points', 'tables', 'no-markdown', 'word-limit']
  if (mods.some(m => formatMods.includes(m.id))) return true
  const formatWords = ['formato', 'format', 'estructura', 'lista', 'tabla', 'párrafo', 'sección', 'bullet', 'markdown']
  return formatWords.some(w => text.includes(w))
}

function hasConstraints(text: string, mods: ActiveModifier[]): boolean {
  const constraintMods = ['word-limit', 'no-clichés', 'no-markdown', 'spanish', 'english']
  if (mods.some(m => constraintMods.includes(m.id))) return true
  const constraintWords = ['máximo', 'maximo', 'mínimo', 'minimo', 'limitá', 'limita', 'sin', 'no uses', 'evitá', 'evita', 'solo', 'únicamente', 'max', 'min', 'restrict']
  return constraintWords.some(w => text.includes(w))
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-400'
  if (score >= 60) return 'text-yellow-400'
  if (score >= 40) return 'text-orange-400'
  return 'text-red-400'
}

export function getScoreLabel(score: number): string {
  if (score >= 80) return 'Excelente'
  if (score >= 60) return 'Bueno'
  if (score >= 40) return 'Mejorable'
  return 'Incompleto'
}
