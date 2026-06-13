import React, { useState, useEffect, useRef } from 'react'
import { Search, X } from 'lucide-react'
import { TEMPLATES } from '../data/templates'
import type { Template } from '../types'
import { clsx } from 'clsx'

interface TemplateSearchModalProps {
  open: boolean
  onClose: () => void
  onLoad: (template: Template) => void
}

export function TemplateSearchModal({ open, onClose, onLoad }: TemplateSearchModalProps) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(0)
  const [prevSearch, setPrevSearch] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = TEMPLATES.filter(t =>
    !search || [t.name, t.description, t.category, ...t.tags].some(s =>
      s.toLowerCase().includes(search.toLowerCase())
    )
  )

  // Reset de la selección cuando cambia la búsqueda — ajuste de estado en
  // render (patrón recomendado de React), evita el efecto con setState.
  if (search !== prevSearch) {
    setPrevSearch(search)
    setSelected(0)
  }

  // Autofocus al montar. El componente se remonta en cada apertura (key en el
  // padre), así que esto corre una sola vez por apertura sin tocar estado.
  useEffect(() => {
    const id = setTimeout(() => inputRef.current?.focus(), 50)
    return () => clearTimeout(id)
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected(s => Math.min(s + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected(s => Math.max(s - 1, 0))
    } else if (e.key === 'Enter' && filtered[selected]) {
      onLoad(filtered[selected])
      onClose()
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-800">
          <Search className="w-4 h-4 text-gray-500" />
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Buscar plantillas..."
            className="flex-1 bg-transparent text-sm text-gray-200 placeholder-gray-500 focus:outline-none"
          />
          <button onClick={onClose} className="text-gray-600 hover:text-gray-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-600">
              No hay plantillas que coincidan
            </div>
          ) : (
            filtered.map((t, i) => (
              <button
                key={t.id}
                onClick={() => { onLoad(t); onClose() }}
                onMouseEnter={() => setSelected(i)}
                className={clsx(
                  'w-full flex items-start gap-3 px-3 py-2.5 rounded-lg text-left transition-colors',
                  selected === i ? 'bg-violet-600/20 text-white' : 'text-gray-400 hover:bg-gray-800'
                )}
              >
                <div className="flex-1 min-w-0">
                  <p className={clsx('text-sm font-medium', selected === i ? 'text-white' : 'text-gray-200')}>
                    {t.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{t.description}</p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="text-[10px] text-gray-600">{t.category}</span>
                  <span className="text-[10px] text-violet-500 bg-violet-950/50 px-1.5 py-0.5 rounded">
                    {t.framework.toUpperCase()}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t border-gray-800 flex items-center gap-4 text-[10px] text-gray-600">
          <span>↑↓ navegar</span>
          <span>↵ cargar</span>
          <span>Esc cerrar</span>
        </div>
      </div>
    </div>
  )
}
