import { useState } from 'react'
import { Key, Sparkles, Trash2, AlertTriangle, Loader2, ChevronDown, ChevronUp, Eye, EyeOff } from 'lucide-react'
import { improvePrompt, suggestImprovements, generateFewShot } from '../utils/aiClient'
import type { AISettings, AIProvider, ProviderSettings } from '../types'
import { clsx } from 'clsx'

interface AIAssistantProps {
  settings: AISettings
  onSettingsChange: (s: AISettings) => void
  prompt: string
}

type Action = 'improve' | 'suggest' | 'fewshot'

const ACTIONS: { id: Action; label: string }[] = [
  { id: 'improve', label: 'Mejorar prompt' },
  { id: 'suggest', label: 'Qué le falta' },
  { id: 'fewshot', label: 'Ejemplos few-shot' },
]

interface ProviderDef {
  id: AIProvider
  label: string
  color: string
  defaultModel: string
  modelPlaceholder: string
  needsEndpoint?: boolean
  docsUrl: string
  keyLabel?: string
  keyPlaceholder: string
  note?: string
}

const PROVIDERS: ProviderDef[] = [
  {
    id: 'anthropic',
    label: 'Claude',
    color: 'bg-orange-500',
    defaultModel: 'claude-sonnet-4-5',
    modelPlaceholder: 'claude-sonnet-4-5 / claude-opus-4-7',
    docsUrl: 'https://console.anthropic.com/',
    keyPlaceholder: 'sk-ant-...',
  },
  {
    id: 'openai',
    label: 'ChatGPT',
    color: 'bg-emerald-500',
    defaultModel: 'gpt-4o',
    modelPlaceholder: 'gpt-4o / gpt-4o-mini / gpt-4-turbo',
    docsUrl: 'https://platform.openai.com/api-keys',
    keyPlaceholder: 'sk-...',
  },
  {
    id: 'gemini',
    label: 'Gemini',
    color: 'bg-blue-500',
    defaultModel: 'gemini-2.0-flash',
    modelPlaceholder: 'gemini-2.0-flash / gemini-1.5-pro',
    docsUrl: 'https://aistudio.google.com/app/apikey',
    keyPlaceholder: 'AIza...',
    keyLabel: 'Google AI API Key',
  },
  {
    id: 'grok',
    label: 'Grok',
    color: 'bg-gray-400',
    defaultModel: 'grok-3-mini',
    modelPlaceholder: 'grok-3-mini / grok-3 / grok-2',
    docsUrl: 'https://console.x.ai/',
    keyPlaceholder: 'xai-...',
  },
  {
    id: 'azure',
    label: 'Azure / Copilot',
    color: 'bg-sky-500',
    defaultModel: 'gpt-4o',
    modelPlaceholder: 'gpt-4o',
    needsEndpoint: true,
    docsUrl: 'https://portal.azure.com/',
    keyPlaceholder: '32 caracteres hex',
    keyLabel: 'Azure API Key',
    note: 'Requiere una suscripción a Azure OpenAI Service. El endpoint tiene formato: https://RESOURCE.openai.azure.com/',
  },
]

export function AIAssistant({ settings, onSettingsChange, prompt }: AIAssistantProps) {
  const [expanded, setExpanded] = useState(false)
  const [showKey, setShowKey] = useState<AIProvider | null>(null)
  const [loading, setLoading] = useState<Action | null>(null)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [draftKeys, setDraftKeys] = useState<Partial<Record<AIProvider, string>>>({})

  const active = settings.activeProvider
  const provDef = PROVIDERS.find(p => p.id === active)!
  const provSettings: ProviderSettings = settings.providers[active]
  const hasKey = !!provSettings.apiKey

  const setProvider = (p: AIProvider) => {
    onSettingsChange({ ...settings, activeProvider: p })
    setResult(null)
    setError(null)
  }

  const saveKey = (provider: AIProvider) => {
    const key = draftKeys[provider]?.trim()
    if (!key) return
    onSettingsChange({
      ...settings,
      providers: {
        ...settings.providers,
        [provider]: { ...settings.providers[provider], apiKey: key },
      },
    })
    setDraftKeys(prev => ({ ...prev, [provider]: '' }))
  }

  const clearKey = (provider: AIProvider) => {
    onSettingsChange({
      ...settings,
      providers: {
        ...settings.providers,
        [provider]: { ...settings.providers[provider], apiKey: '' },
      },
    })
  }

  const updateProviderField = (provider: AIProvider, field: keyof ProviderSettings, value: string) => {
    onSettingsChange({
      ...settings,
      providers: {
        ...settings.providers,
        [provider]: { ...settings.providers[provider], [field]: value },
      },
    })
  }

  const runAction = async (action: Action) => {
    if (!hasKey || !prompt) return
    setLoading(action)
    setResult(null)
    setError(null)
    try {
      let res = ''
      if (action === 'improve') res = await improvePrompt(active, provSettings, prompt)
      if (action === 'suggest') res = await suggestImprovements(active, provSettings, prompt)
      if (action === 'fewshot') res = await generateFewShot(active, provSettings, prompt)
      setResult(res)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error desconocido')
    } finally {
      setLoading(null)
    }
  }

  const activeProviderHasKey = (p: AIProvider) => !!settings.providers[p].apiKey

  return (
    <div className="border border-gray-700/50 rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-800/30 hover:bg-gray-800/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-violet-400" />
          <span className="text-sm font-medium text-gray-200">Asistente IA</span>
          <span className="text-[10px] text-gray-600 bg-gray-800 px-1.5 py-0.5 rounded">opcional · BYOK</span>
          {/* dots for providers with keys */}
          <div className="flex items-center gap-1">
            {PROVIDERS.map(p => activeProviderHasKey(p.id) && (
              <span key={p.id} className={clsx('w-1.5 h-1.5 rounded-full', p.color)} title={p.label} />
            ))}
          </div>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
      </button>

      {expanded && (
        <div className="p-4 space-y-4 animate-fade-in">
          {/* Privacy notice */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-950/30 border border-amber-800/30 text-xs text-amber-400">
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Tus keys nunca salen de tu browser.</strong> Las llamadas van directo al proveedor desde tu client. Revisá los costos en tu dashboard de cada servicio.
            </span>
          </div>

          {/* Provider tabs */}
          <div className="space-y-2">
            <label className="text-xs text-gray-500 uppercase tracking-wider">Proveedor activo</label>
            <div className="flex flex-wrap gap-1.5">
              {PROVIDERS.map(p => (
                <button
                  key={p.id}
                  onClick={() => setProvider(p.id)}
                  className={clsx(
                    'flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all border',
                    active === p.id
                      ? 'border-violet-600 bg-violet-900/30 text-violet-200'
                      : 'border-gray-700 text-gray-500 hover:text-gray-300 hover:border-gray-600'
                  )}
                >
                  <span className={clsx('w-2 h-2 rounded-full', p.color)} />
                  {p.label}
                  {activeProviderHasKey(p.id) && (
                    <span className="text-[9px] text-emerald-400">✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Active provider config */}
          <div className="space-y-3 p-3 rounded-lg bg-gray-900 border border-gray-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-300">{provDef.label}</span>
              {hasKey && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-gray-500 font-mono">{provSettings.apiKey.slice(0, 10)}…</span>
                  <button onClick={() => clearKey(active)} className="flex items-center gap-1 text-[11px] text-red-400 hover:text-red-300">
                    <Trash2 className="w-3 h-3" /> Borrar key
                  </button>
                </div>
              )}
            </div>

            {provDef.note && (
              <p className="text-[10px] text-gray-600 leading-relaxed">{provDef.note}</p>
            )}

            {/* Azure endpoint + deployment */}
            {provDef.needsEndpoint && (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500">Endpoint URL</label>
                  <input
                    type="text"
                    value={provSettings.endpoint || ''}
                    onChange={e => updateProviderField(active, 'endpoint', e.target.value)}
                    placeholder="https://RESOURCE.openai.azure.com/"
                    className="w-full px-2 py-1 text-xs bg-gray-800 border border-gray-700 rounded text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500">Deployment name</label>
                  <input
                    type="text"
                    value={provSettings.deployment || ''}
                    onChange={e => updateProviderField(active, 'deployment', e.target.value)}
                    placeholder="gpt-4o"
                    className="w-full px-2 py-1 text-xs bg-gray-800 border border-gray-700 rounded text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  />
                </div>
              </div>
            )}

            {/* API Key field */}
            {!hasKey ? (
              <div className="space-y-1">
                <label className="text-[10px] text-gray-500">{provDef.keyLabel || 'API Key'}</label>
                <div className="flex gap-2">
                  <input
                    type={showKey === active ? 'text' : 'password'}
                    value={draftKeys[active] || ''}
                    onChange={e => setDraftKeys(prev => ({ ...prev, [active]: e.target.value }))}
                    onKeyDown={e => { if (e.key === 'Enter') saveKey(active) }}
                    placeholder={provDef.keyPlaceholder}
                    className="flex-1 px-2 py-1.5 text-xs bg-gray-800 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500 font-mono"
                  />
                  <button
                    onClick={() => setShowKey(v => v === active ? null : active)}
                    className="px-2 text-gray-600 hover:text-gray-300 bg-gray-800 border border-gray-700 rounded-lg"
                  >
                    {showKey === active ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => saveKey(active)}
                    disabled={!draftKeys[active]?.trim()}
                    className="px-3 py-1 text-xs bg-violet-600 hover:bg-violet-500 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg transition-colors"
                  >
                    Guardar
                  </button>
                </div>
                <a
                  href={provDef.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-violet-500 hover:text-violet-400"
                >
                  Obtener key →
                </a>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <Key className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  <span className="text-xs text-emerald-400">Key configurada</span>
                </div>
                {/* Model selector */}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500">Modelo</label>
                  <input
                    type="text"
                    value={provSettings.model}
                    onChange={e => updateProviderField(active, 'model', e.target.value)}
                    placeholder={provDef.modelPlaceholder}
                    className="w-full px-2 py-1 text-xs bg-gray-800 border border-gray-700 rounded text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500 font-mono"
                  />
                  <p className="text-[10px] text-gray-600">Ej: {provDef.modelPlaceholder}</p>
                </div>
              </>
            )}
          </div>

          {/* Actions */}
          {hasKey && (
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-2">
                {ACTIONS.map(action => (
                  <button
                    key={action.id}
                    onClick={() => runAction(action.id)}
                    disabled={!prompt || loading !== null}
                    className={clsx(
                      'flex flex-col items-center gap-1 p-2 rounded-lg border text-center transition-all',
                      !prompt || loading !== null
                        ? 'border-gray-700 text-gray-600 cursor-not-allowed'
                        : 'border-gray-700 hover:border-violet-600 hover:bg-violet-950/20 text-gray-400 hover:text-gray-200'
                    )}
                  >
                    {loading === action.id
                      ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      : <Sparkles className="w-3.5 h-3.5" />
                    }
                    <span className="text-[10px] leading-tight">{action.label}</span>
                  </button>
                ))}
              </div>
              {!prompt && (
                <p className="text-[10px] text-gray-600 text-center">Completá el prompt primero</p>
              )}
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-950/30 border border-red-800/30 text-xs text-red-400">
              <strong>Error:</strong> {error}
            </div>
          )}

          {result && (
            <div className="space-y-2">
              <span className="text-xs font-medium text-gray-400">Resultado</span>
              <pre className="font-mono text-xs text-gray-300 leading-relaxed whitespace-pre-wrap bg-gray-900 p-3 rounded-lg border border-gray-700 max-h-48 overflow-y-auto">
                {result}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
