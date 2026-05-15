import { Plus, Trash2 } from 'lucide-react'
import type { PromptFields, CustomField, FrameworkId } from '../types'
import { FRAMEWORKS } from '../data/frameworks'

interface FieldEditorProps {
  frameworkId: FrameworkId
  fields: PromptFields
  customFields: CustomField[]
  onFieldChange: (key: string, value: string) => void
  onCustomFieldChange: (id: string, key: 'label' | 'value', value: string) => void
  onAddCustomField: () => void
  onRemoveCustomField: (id: string) => void
}

export function FieldEditor({
  frameworkId,
  fields,
  customFields,
  onFieldChange,
  onCustomFieldChange,
  onAddCustomField,
  onRemoveCustomField,
}: FieldEditorProps) {
  const framework = FRAMEWORKS.find(f => f.id === frameworkId)!

  if (frameworkId === 'custom') {
    return (
      <div className="space-y-3">
        {customFields.map((field, idx) => (
          <div key={field.id} className="space-y-1 group">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={field.label}
                onChange={e => onCustomFieldChange(field.id, 'label', e.target.value)}
                placeholder={`Sección ${idx + 1}`}
                className="flex-1 px-2 py-1 text-xs font-medium bg-transparent border-b border-gray-700 text-gray-300 placeholder-gray-600 focus:outline-none focus:border-violet-500"
              />
              <button
                onClick={() => onRemoveCustomField(field.id)}
                className="p-1 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <textarea
              value={field.value}
              onChange={e => onCustomFieldChange(field.id, 'value', e.target.value)}
              placeholder="Contenido de esta sección..."
              rows={3}
              className="w-full px-3 py-2 text-sm bg-gray-800/50 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent resize-none"
            />
          </div>
        ))}

        <button
          onClick={onAddCustomField}
          className="flex items-center gap-1.5 text-sm text-violet-400 hover:text-violet-300 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Agregar sección
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {framework.fields.map(fieldDef => (
        <div key={fieldDef.key} className="space-y-1">
          <label className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
            <span className="text-violet-400 font-mono text-[10px] uppercase tracking-wider bg-violet-950/50 px-1.5 py-0.5 rounded">
              {fieldDef.label}
            </span>
            {fieldDef.optional && (
              <span className="text-gray-600 text-[10px]">opcional</span>
            )}
          </label>
          {fieldDef.multiline ? (
            <textarea
              value={fields[fieldDef.key] ?? ''}
              onChange={e => onFieldChange(fieldDef.key, e.target.value)}
              placeholder={fieldDef.placeholder}
              rows={3}
              className="w-full px-3 py-2 text-sm bg-gray-800/50 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent resize-none"
            />
          ) : (
            <input
              type="text"
              value={fields[fieldDef.key] ?? ''}
              onChange={e => onFieldChange(fieldDef.key, e.target.value)}
              placeholder={fieldDef.placeholder}
              className="w-full px-3 py-2 text-sm bg-gray-800/50 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent"
            />
          )}
        </div>
      ))}
    </div>
  )
}
