export type FrameworkId = 'rtf' | 'crispe' | 'risen' | 'costar' | 'cot' | 'relay' | 'custom' | 'image'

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

// AI providers
export type AIProvider = 'anthropic' | 'openai' | 'gemini' | 'grok' | 'azure'

export interface ProviderSettings {
  apiKey: string
  model: string
  endpoint?: string   // Azure only
  deployment?: string // Azure only
}

export interface AISettings {
  activeProvider: AIProvider
  providers: Record<AIProvider, ProviderSettings>
}

export const DEFAULT_AI_SETTINGS: AISettings = {
  activeProvider: 'anthropic',
  providers: {
    anthropic: { apiKey: '', model: 'claude-sonnet-4-6' },
    openai: { apiKey: '', model: 'gpt-4o' },
    gemini: { apiKey: '', model: 'gemini-2.5-flash' },
    grok: { apiKey: '', model: 'grok-3-mini' },
    azure: { apiKey: '', model: 'gpt-4o', endpoint: '', deployment: 'gpt-4o' },
  },
}

// Image generation
export type ImageModel = 'midjourney' | 'dalle' | 'stablediffusion' | 'flux' | 'ideogram'
