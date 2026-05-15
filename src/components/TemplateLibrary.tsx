import { useState } from 'react'
import { TEMPLATES, TEMPLATE_CATEGORIES } from '../data/templates'
import type { Template } from '../types'
import { Tag } from 'lucide-react'
import { clsx } from 'clsx'

interface TemplateLibraryProps {
  onLoad: (template: Template) => void
}

export function TemplateLibrary({ onLoad }: TemplateLibraryProps) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string | null>(null)

  const filtered = TEMPLATES.filter(t => {
    const matchesSearch = !search || [t.name, t.description, ...t.tags].some(s => s.toLowerCase().includes(search.toLowerCase()))
    const matchesCategory = !category || t.category === category
    return matchesSearch && matchesCategory
  })

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar plantillas..."
          className="w-full px-3 py-2 text-sm bg-gray-800/50 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent"
        />
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setCategory(null)}
            className={clsx(
              'px-2 py-0.5 rounded-full text-[11px] transition-colors',
              !category ? 'bg-violet-700 text-white' : 'bg-gray-800 text-gray-500 hover:text-gray-300'
            )}
          >
            Todas
          </button>
          {TEMPLATE_CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat === category ? null : cat)}
              className={clsx(
                'px-2 py-0.5 rounded-full text-[11px] transition-colors',
                category === cat ? 'bg-violet-700 text-white' : 'bg-gray-800 text-gray-500 hover:text-gray-300'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <p className="text-xs text-gray-600 py-4 text-center">No hay plantillas que coincidan</p>
        ) : (
          filtered.map(template => (
            <button
              key={template.id}
              onClick={() => onLoad(template)}
              className="w-full text-left p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 border border-gray-700/50 hover:border-gray-600 transition-all group"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-200 group-hover:text-white">{template.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{template.description}</p>
                </div>
                <span className="text-[10px] text-gray-600 bg-gray-700/50 px-1.5 py-0.5 rounded flex-shrink-0">
                  {template.framework.toUpperCase()}
                </span>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {template.tags.slice(0, 3).map(tag => (
                  <span key={tag} className="text-[10px] text-violet-400/70 flex items-center gap-0.5">
                    <Tag className="w-2.5 h-2.5" />{tag}
                  </span>
                ))}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
