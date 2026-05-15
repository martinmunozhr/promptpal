export type FrameworkId = 'rtf' | 'crispe' | 'risen' | 'costar' | 'cot' | 'custom'

export interface FieldDefinition {
  key: string
  label: string
  placeholder: string
  multiline?: boolean
  optional?: boolean
}

export interface Framework {
  id: FrameworkId
  name: string
  description: string
  fields: FieldDefinition[]
}

export interface PromptFields {
  [key: string]: string
}

export interface CustomField {
  id: string
  label: string
  value: string
}

export interface Modifier {
  id: string
  label: string
  text: string
  hasInput?: boolean
  inputPlaceholder?: string
  inputDefault?: string
}

export interface Template {
  id: string
  name: string
  description: string
  category: string
  framework: FrameworkId
  fields: PromptFields
  customFields?: CustomField[]
  tags: string[]
}

export interface HistoryEntry {
  id: string
  prompt: string
  framework: FrameworkId
  fields: PromptFields
  customFields: CustomField[]
  activeModifiers: ActiveModifier[]
  createdAt: number
  tags: string[]
  isFavorite: boolean
  name?: string
}

export interface ActiveModifier {
  id: string
  inputValue?: string
}

export interface QualityCheck {
  id: string
  label: string
  passed: boolean
  weight: number
}

export interface AISettings {
  apiKey: string
  model: string
}
