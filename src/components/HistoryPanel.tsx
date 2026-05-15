import { useState } from 'react'
import type { HistoryEntry } from '../types'
import { Heart, Trash2, Clock, Search } from 'lucide-react'
import { clsx } from 'clsx'

interface HistoryPanelProps {
  entries: HistoryEntry[]
  onLoad: (entry: HistoryEntry) => void
  onToggleFavorite: (id: string) => void
  onRemove: (id: string) => void
}

export function HistoryPanel({ entries, onLoad, onToggleFavorite, onRemove }: HistoryPanelProps) {
  const [search, setSearch] = useState('')
  const [showFavOnly, setShowFavOnly] = useState(false)

  const filtered = entries.filter(e => {
    const matchesSearch = !search || e.prompt.toLowerCase().includes(search.toLowerCase()) || e.name?.toLowerCase().includes(search.toLowerCase())
    const matchesFav = !showFavOnly || e.isFavorite
    return matchesSearch && matchesFav
  })

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <Clock className="w-8 h-8 text-gray-700 mb-2" />
        <p className="text-sm text-gray-600">Aún no guardaste prompts</p>
        <p className="text-xs text-gray-700 mt-1">Usá ⌘S para guardar en favoritos</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar en historial..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-800/50 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500"
          />
        </div>
        <button
          onClick={() => setShowFavOnly(v => !v)}
          className={clsx(
            'p-1.5 rounded-lg transition-colors',
            showFavOnly ? 'text-rose-400 bg-rose-950/30' : 'text-gray-600 hover:text-gray-400 hover:bg-gray-800'
          )}
          title="Solo favoritos"
        >
          <Heart className="w-3.5 h-3.5" fill={showFavOnly ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <p className="text-xs text-gray-600 py-4 text-center">No hay resultados</p>
        ) : (
          filtered.map(entry => (
            <div
              key={entry.id}
              className="p-3 rounded-lg bg-gray-800/50 border border-gray-700/50 hover:border-gray-600 group transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  onClick={() => onLoad(entry)}
                  className="flex-1 text-left min-w-0"
                >
                  <p className="text-xs text-gray-300 group-hover:text-white line-clamp-2 leading-relaxed">
                    {entry.prompt.slice(0, 120)}{entry.prompt.length > 120 ? '…' : ''}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[10px] text-gray-600 bg-gray-700/50 px-1.5 py-0.5 rounded">
                      {entry.framework.toUpperCase()}
                    </span>
                    <span className="text-[10px] text-gray-700">
                      {new Date(entry.createdAt).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </button>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => onToggleFavorite(entry.id)}
                    className={clsx(
                      'p-1 rounded transition-colors',
                      entry.isFavorite ? 'text-rose-400' : 'text-gray-700 hover:text-gray-400 opacity-0 group-hover:opacity-100'
                    )}
                  >
                    <Heart className="w-3.5 h-3.5" fill={entry.isFavorite ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    onClick={() => onRemove(entry.id)}
                    className="p-1 rounded text-gray-700 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
