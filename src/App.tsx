import { useState, useEffect, useCallback, useMemo } from 'react'
import { Header } from './components/Header'
import { FrameworkSelector } from './components/FrameworkSelector'
import { FieldEditor } from './components/FieldEditor'
import { ImagePromptBuilder } from './components/ImagePromptBuilder'
import { ModifierChips } from './components/ModifierChips'
import { PreviewPanel } from './components/PreviewPanel'
import { QualityScore } from './components/QualityScore'
import { TemplateLibrary } from './components/TemplateLibrary'
import { HistoryPanel } from './components/HistoryPanel'
import { AIAssistant } from './components/AIAssistant'
import { TemplateSearchModal } from './components/TemplateSearchModal'
import { useTheme } from './hooks/useTheme'
import { useHistory } from './hooks/useHistory'
import { useLocalStorage } from './hooks/useLocalStorage'
import { assemblePrompt } from './utils/promptAssembler'
import { computeQuality } from './utils/qualityScore'
import { copyToClipboard, parseShareLink } from './utils/export'
import type { FrameworkId, PromptFields, CustomField, ActiveModifier, Template, AISettings, HistoryEntry } from './types'
import { DEFAULT_AI_SETTINGS } from './types'
import { BookOpen, Clock, ChevronRight, ChevronLeft, RotateCcw } from 'lucide-react'
import { clsx } from 'clsx'

const DEFAULT_CUSTOM_FIELDS: CustomField[] = [
  { id: '1', label: 'Sección 1', value: '' },
  { id: '2', label: 'Sección 2', value: '' },
]

type SidePanel = 'templates' | 'history' | null

export default function App() {
  const [isDark, toggleTheme] = useTheme()
  const { entries, save, toggleFavorite, remove } = useHistory()

  const [framework, setFramework] = useLocalStorage<FrameworkId>('pf-framework', 'rtf')
  const [fields, setFields] = useLocalStorage<PromptFields>('pf-fields', {})
  const [customFields, setCustomFields] = useLocalStorage<CustomField[]>('pf-custom-fields', DEFAULT_CUSTOM_FIELDS)
  const [activeModifiers, setActiveModifiers] = useLocalStorage<ActiveModifier[]>('pf-modifiers', [])
  const [rawAiSettings, setAiSettings] = useLocalStorage<AISettings | Record<string, unknown>>('pf-ai-settings', DEFAULT_AI_SETTINGS)

  // Migrate old single-provider format to multi-provider
  const aiSettings: AISettings = useMemo(() => {
    const raw = rawAiSettings as Record<string, unknown>
    if (raw && typeof raw === 'object' && 'providers' in raw) {
      return raw as unknown as AISettings
    }
    return DEFAULT_AI_SETTINGS
  }, [rawAiSettings])

  const setAiSettingsTyped = (s: AISettings) => setAiSettings(s)

  const [sidePanel, setSidePanel] = useState<SidePanel>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [previewCollapsed, setPreviewCollapsed] = useState(false)
  const [savedToast, setSavedToast] = useState(false)

  // Corre una sola vez al montar para hidratar desde un link compartido. Los
  // setters de useLocalStorage son estables, así que la dep array vacía es
  // intencional.
  useEffect(() => {
    const parsed = parseShareLink(window.location.search)
    if (parsed) {
      if (parsed.framework) setFramework(parsed.framework)
      if (parsed.fields) setFields(parsed.fields)
      if (parsed.customFields) setCustomFields(parsed.customFields)
      if (parsed.activeModifiers) setActiveModifiers(parsed.activeModifiers)
      window.history.replaceState({}, '', window.location.pathname)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const prompt = useMemo(
    () => assemblePrompt(framework, fields, customFields, activeModifiers),
    [framework, fields, customFields, activeModifiers]
  )

  const { score, checks } = useMemo(
    () => framework === 'image'
      ? { score: 0, checks: [] }
      : computeQuality(framework, fields, customFields, activeModifiers, prompt),
    [framework, fields, customFields, activeModifiers, prompt]
  )

  const handleFieldChange = (key: string, value: string) => {
    setFields(prev => ({ ...prev, [key]: value }))
  }

  const handleCustomFieldChange = (id: string, key: 'label' | 'value', value: string) => {
    setCustomFields(prev => prev.map(f => f.id === id ? { ...f, [key]: value } : f))
  }

  const handleAddCustomField = () => {
    setCustomFields(prev => [...prev, { id: Date.now().toString(), label: `Sección ${prev.length + 1}`, value: '' }])
  }

  const handleRemoveCustomField = (id: string) => {
    setCustomFields(prev => prev.filter(f => f.id !== id))
  }

  const handleToggleModifier = (id: string, inputDefault?: string) => {
    setActiveModifiers(prev => {
      const exists = prev.find(m => m.id === id)
      if (exists) return prev.filter(m => m.id !== id)
      return [...prev, { id, inputValue: inputDefault ?? '' }]
    })
  }

  const handleUpdateModifierInput = (id: string, inputValue: string) => {
    setActiveModifiers(prev => prev.map(m => m.id === id ? { ...m, inputValue } : m))
  }

  const handleLoadTemplate = (template: Template) => {
    setFramework(template.framework)
    setFields(template.fields)
    if (template.customFields) setCustomFields(template.customFields)
    setActiveModifiers([])
    setSidePanel(null)
    setSearchOpen(false)
  }

  const handleLoadHistoryEntry = (entry: HistoryEntry) => {
    setFramework(entry.framework)
    setFields(entry.fields)
    setCustomFields(entry.customFields)
    setActiveModifiers(entry.activeModifiers)
    setSidePanel(null)
  }

  const handleSaveToFavorites = useCallback(() => {
    if (!prompt) return
    save(prompt, framework, fields, customFields, activeModifiers)
    setSavedToast(true)
    setTimeout(() => setSavedToast(false), 2000)
  }, [prompt, framework, fields, customFields, activeModifiers, save])

  const handleReset = () => {
    setFields({})
    setCustomFields(DEFAULT_CUSTOM_FIELDS)
    setActiveModifiers([])
  }

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key === 'k') { e.preventDefault(); setSearchOpen(true) }
      if (mod && (e.key === 'Enter')) { e.preventDefault(); if (prompt) copyToClipboard(prompt) }
      if (mod && e.key === 's') { e.preventDefault(); handleSaveToFavorites() }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [prompt, handleSaveToFavorites])

  return (
    <div className={clsx('h-screen flex flex-col', isDark ? 'dark lf-canvas text-gray-100' : 'bg-gray-50 text-gray-900')}>
      <Header isDark={isDark} onToggleTheme={toggleTheme} />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left sidebar */}
        <aside className={clsx(
          'border-r border-gray-800 flex-shrink-0 transition-all duration-200 overflow-hidden',
          sidePanel ? 'w-72' : 'w-10'
        )}>
          <div className="flex h-full">
            <div className="w-10 flex-shrink-0 flex flex-col items-center pt-3 gap-1">
              <button
                onClick={() => setSidePanel(v => v === 'templates' ? null : 'templates')}
                title="Plantillas (⌘K)"
                className={clsx(
                  'w-8 h-8 flex items-center justify-center rounded-lg transition-colors',
                  sidePanel === 'templates'
                    ? 'bg-violet-600/20 text-violet-400'
                    : 'text-gray-600 hover:text-gray-300 hover:bg-gray-800'
                )}
              >
                <BookOpen className="w-4 h-4" />
              </button>
              <button
                onClick={() => setSidePanel(v => v === 'history' ? null : 'history')}
                title="Historial"
                className={clsx(
                  'w-8 h-8 flex items-center justify-center rounded-lg transition-colors relative',
                  sidePanel === 'history'
                    ? 'bg-violet-600/20 text-violet-400'
                    : 'text-gray-600 hover:text-gray-300 hover:bg-gray-800'
                )}
              >
                <Clock className="w-4 h-4" />
                {entries.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-violet-500" />
                )}
              </button>
            </div>

            {sidePanel && (
              <div className="flex-1 p-4 overflow-y-auto min-w-0 animate-fade-in border-l border-gray-800/50">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                    {sidePanel === 'templates' ? 'Plantillas' : 'Historial'}
                  </h3>
                  <button onClick={() => setSidePanel(null)} className="text-gray-600 hover:text-gray-400 p-0.5 rounded">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
                {sidePanel === 'templates' && (
                  <TemplateLibrary onLoad={handleLoadTemplate} />
                )}
                {sidePanel === 'history' && (
                  <HistoryPanel
                    entries={entries}
                    onLoad={handleLoadHistoryEntry}
                    onToggleFavorite={toggleFavorite}
                    onRemove={remove}
                  />
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Main editor */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 min-w-0">
          <div className="max-w-2xl mx-auto space-y-6">
            <section className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <FrameworkSelector selected={framework} onSelect={fw => { setFramework(fw); setFields({}) }} />
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-gray-400 transition-colors mt-5 flex-shrink-0"
                  title="Limpiar campos"
                >
                  <RotateCcw className="w-3 h-3" />
                  Limpiar
                </button>
              </div>

              {framework === 'image' ? (
                <ImagePromptBuilder
                  fields={fields}
                  onFieldChange={handleFieldChange}
                />
              ) : (
                <FieldEditor
                  frameworkId={framework}
                  fields={fields}
                  customFields={customFields}
                  onFieldChange={handleFieldChange}
                  onCustomFieldChange={handleCustomFieldChange}
                  onAddCustomField={handleAddCustomField}
                  onRemoveCustomField={handleRemoveCustomField}
                />
              )}
            </section>

            {framework !== 'image' && (
            <section>
              <ModifierChips
                activeModifiers={activeModifiers}
                onToggle={handleToggleModifier}
                onUpdateInput={handleUpdateModifierInput}
              />
            </section>
            )}

            <div className="flex items-center justify-end">
              <button
                onClick={handleSaveToFavorites}
                disabled={!prompt}
                className={clsx(
                  'text-xs px-3 py-1.5 rounded-lg transition-colors border',
                  prompt
                    ? savedToast
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-gray-700 text-gray-400 hover:border-violet-600 hover:text-violet-300'
                    : 'border-gray-800 text-gray-700 cursor-not-allowed'
                )}
              >
                {savedToast ? '✓ Guardado' : '⌘S · Guardar en historial'}
              </button>
            </div>

            <AIAssistant
              settings={aiSettings}
              onSettingsChange={setAiSettingsTyped}
              prompt={prompt}
            />

            <div className="h-8" />
          </div>
        </main>

        {/* Right: Preview + Quality */}
        <aside className={clsx(
          'border-l border-gray-800 flex-shrink-0 flex flex-col transition-all duration-200',
          previewCollapsed ? 'w-8' : 'w-80 xl:w-96'
        )}>
          <button
            onClick={() => setPreviewCollapsed(v => !v)}
            className="w-full flex items-center justify-center py-2 border-b border-gray-800 text-gray-600 hover:text-gray-400 transition-colors flex-shrink-0"
            title={previewCollapsed ? 'Expandir preview' : 'Colapsar preview'}
          >
            {previewCollapsed
              ? <ChevronLeft className="w-4 h-4" />
              : <ChevronRight className="w-4 h-4" />
            }
          </button>

          {!previewCollapsed && (
            <>
              <div className="flex-1 min-h-0">
                <PreviewPanel
                  prompt={prompt}
                  framework={framework}
                  fields={fields}
                  customFields={customFields}
                  activeModifiers={activeModifiers}
                />
              </div>
              {framework !== 'image' && (
                <div className="border-t border-gray-800 p-4 flex-shrink-0">
                  <QualityScore score={score} checks={checks} />
                </div>
              )}
            </>
          )}
        </aside>
      </div>

      <TemplateSearchModal
        key={searchOpen ? 'search-open' : 'search-closed'}
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onLoad={handleLoadTemplate}
      />
    </div>
  )
}
