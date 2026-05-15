import { FRAMEWORKS } from '../data/frameworks'
import type { FrameworkId } from '../types'
import { clsx } from 'clsx'

interface FrameworkSelectorProps {
  selected: FrameworkId
  onSelect: (id: FrameworkId) => void
}

export function FrameworkSelector({ selected, onSelect }: FrameworkSelectorProps) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Framework</label>
      <div className="flex flex-wrap gap-2">
        {FRAMEWORKS.map(fw => (
          <button
            key={fw.id}
            onClick={() => onSelect(fw.id)}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
              selected === fw.id
                ? 'bg-violet-600 text-white shadow-sm shadow-violet-900'
                : 'bg-gray-800 text-gray-400 hover:text-gray-200 hover:bg-gray-700'
            )}
            title={fw.description}
          >
            {fw.name}
          </button>
        ))}
      </div>
      {selected && (
        <p className="text-xs text-gray-500">
          {FRAMEWORKS.find(f => f.id === selected)?.description}
        </p>
      )}
    </div>
  )
}
