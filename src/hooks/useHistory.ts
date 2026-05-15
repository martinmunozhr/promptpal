import { useLocalStorage } from './useLocalStorage'
import type { HistoryEntry, FrameworkId, PromptFields, CustomField, ActiveModifier } from '../types'

export function useHistory() {
  const [entries, setEntries] = useLocalStorage<HistoryEntry[]>('pf-history', [])

  const save = (
    prompt: string,
    framework: FrameworkId,
    fields: PromptFields,
    customFields: CustomField[],
    activeModifiers: ActiveModifier[],
    name?: string
  ): HistoryEntry => {
    const entry: HistoryEntry = {
      id: Date.now().toString(),
      prompt,
      framework,
      fields,
      customFields,
      activeModifiers,
      createdAt: Date.now(),
      tags: [],
      isFavorite: false,
      name,
    }
    setEntries(prev => [entry, ...prev].slice(0, 200))
    return entry
  }

  const toggleFavorite = (id: string) => {
    setEntries(prev => prev.map(e => e.id === id ? { ...e, isFavorite: !e.isFavorite } : e))
  }

  const remove = (id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id))
  }

  return { entries, save, toggleFavorite, remove }
}
