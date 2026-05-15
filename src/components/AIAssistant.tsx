import { useState } from 'react'
import { Key, Sparkles, Trash2, AlertTriangle, Loader2, ChevronDown, ChevronUp } from 'lucide-react'
import { improvePrompt, suggestImprovements, generateFewShot } from '../utils/aiClient'
import type { AISettings } from '../types'
import { clsx } from 'clsx'

interface AIAssistantProps {
  settings: AISettings
  onSettingsChange: (s: AISettings) => void
  prompt: string
  onReplacePrompt?: (improved: string) => void
}

type Action = 'improve' | 'suggest' | 'fewshot'

const ACTIONS: { id: Action; label: string; description: string }[] = [
  { id: 'improve', label: 'Mejorar prompt', description: 'Devuelve una versión optimizada' },
  { id: 'suggest', label: 'Qué le falta', description: 'Análisis crítico del prompt actual' },
  { id: 'fewshot', label: 'Ejemplos few-shot', description: 'Genera 2-3 pares input/output' },
]

export function AIAssistant({ settings, onSettingsChange, prompt, onReplacePrompt }: AIAssistantProps) {
  const [showKey, setShowKey] = useState(false)
  const [loading, setLoading] = useState<Action | null>(null)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)

  const hasKey = !!settings.apiKey

  const runAction = async (action: Action) => {
    if (!hasKey || !prompt) return
    setLoading(action)
    setResult(null)
    setError(null)
    try {
      let res = ''
      if (action === 'improve') res = await improvePrompt(settings.apiKey, settings.model, prompt)
      if (action === 'suggest') res = await suggestImprovements(settings.apiKey, settings.model, prompt)
      if (action === 'fewshot') res = await generateFewShot(settings.apiKey, settings.model, prompt)
      setResult(res)
    } catch (e: any) {
      setError(e.message ?? 'Error desconocido')
    } finally {
      setLoading(null)
    }
  }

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
          {hasKey && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
      </button>

      {expanded && (
        <div className="p-4 space-y-4 animate-fade-in">
          <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-950/30 border border-amber-800/30 text-xs text-amber-400">
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Tu API key nunca sale de tu browser.</strong> Solo se envía directamente a api.anthropic.com. No tenemos servidor. Igual revisá los costos en tu dashboard de Anthropic.
            </div>
          </div>

          {!hasKey ? (
            <div className="space-y-2">
              <label className="text-xs text-gray-400">API Key de Anthropic</label>
              <div className="flex gap-2">
                <input
                  type={showKey ? 'text' : 'password'}
                  placeholder="sk-ant-..."
                  className="flex-1 px-3 py-2 text-sm bg-gray-800 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500 font-mono"
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      const val = (e.target as HTMLInputElement).value.trim()
                      if (val) onSettingsChange({ ...settings, apiKey: val })
                    }
                  }}
                  onBlur={e => {
                    const val = e.target.value.trim()
                    if (val) onSettingsChange({ ...settings, apiKey: val })
                  }}
                />
                <button
                  onClick={() => setShowKey(v => !v)}
                  className="px-2 text-xs text-gray-500 hover:text-gray-300 bg-gray-800 border border-gray-700 rounded-lg"
                >
                  {showKey ? 'Ocultar' : 'Ver'}
                </button>
              </div>
              <p className="text-[10px] text-gray-600">
                Modelo por defecto: claude-sonnet-4-5. Conseguí tu key en console.anthropic.com
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Key className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-xs text-emerald-400">Key guardada</span>
                <span className="text-xs text-gray-600 font-mono">
                  {settings.apiKey.slice(0, 12)}...
                </span>
              </div>
              <button
                onClick={() => onSettingsChange({ ...settings, apiKey: '' })}
                className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                Borrar key
              </button>
            </div>
          )}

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
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-400">Resultado</span>
                {onReplacePrompt && loading === null && (
                  <button
                    onClick={() => onReplacePrompt(result)}
                    className="text-[11px] text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    Usar este prompt →
                  </button>
                )}
              </div>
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
