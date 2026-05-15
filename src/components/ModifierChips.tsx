import { MODIFIERS } from '../data/modifiers'
import type { ActiveModifier } from '../types'
import { clsx } from 'clsx'

interface ModifierChipsProps {
  activeModifiers: ActiveModifier[]
  onToggle: (id: string, inputValue?: string) => void
  onUpdateInput: (id: string, inputValue: string) => void
}

export function ModifierChips({ activeModifiers, onToggle, onUpdateInput }: ModifierChipsProps) {
  const isActive = (id: string) => activeModifiers.some(m => m.id === id)
  const getInput = (id: string) => activeModifiers.find(m => m.id === id)?.inputValue ?? ''

  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Modificadores rápidos</label>
      <div className="flex flex-wrap gap-2">
        {MODIFIERS.map(mod => {
          const active = isActive(mod.id)
          return (
            <div key={mod.id} className="flex items-center gap-1">
              <button
                onClick={() => onToggle(mod.id, mod.inputDefault)}
                className={clsx(
                  'px-2.5 py-1 rounded-full text-xs font-medium transition-all border',
                  active
                    ? 'bg-violet-900/60 border-violet-500 text-violet-200'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-200'
                )}
              >
                {mod.label}
              </button>
              {active && mod.hasInput && (
                <input
                  type="text"
                  value={getInput(mod.id)}
                  onChange={e => onUpdateInput(mod.id, e.target.value)}
                  placeholder={mod.inputPlaceholder}
                  className="w-16 px-2 py-0.5 text-xs bg-gray-800 border border-violet-700 rounded-full text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
