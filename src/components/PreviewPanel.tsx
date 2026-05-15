import { useState } from 'react'
import { Copy, Link, Check, FileJson, FileText } from 'lucide-react'
import { copyToClipboard, downloadAsMarkdown, downloadAsJSON, generateShareLink } from '../utils/export'
import type { FrameworkId, PromptFields, CustomField, ActiveModifier } from '../types'
import { clsx } from 'clsx'

interface PreviewPanelProps {
  prompt: string
  framework: FrameworkId
  fields: PromptFields
  customFields: CustomField[]
  activeModifiers: ActiveModifier[]
}

export function PreviewPanel({ prompt, framework, fields, customFields, activeModifiers }: PreviewPanelProps) {
  const [copied, setCopied] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)

  const handleCopy = async () => {
    const ok = await copyToClipboard(prompt)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleCopyLink = async () => {
    const link = generateShareLink(framework, fields, customFields, activeModifiers)
    const ok = await copyToClipboard(link)
    if (ok) {
      setLinkCopied(true)
      setTimeout(() => setLinkCopied(false), 2000)
    }
  }

  const wordCount = prompt.split(/\s+/).filter(Boolean).length
  const charCount = prompt.length

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-800 flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-400">Preview</span>
          {prompt && (
            <span className="text-[10px] text-gray-600">{wordCount} palabras · {charCount} chars</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => downloadAsMarkdown(prompt, framework)}
            disabled={!prompt}
            title="Descargar .md"
            className="p-1.5 rounded text-gray-500 hover:text-gray-300 hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => downloadAsJSON(prompt, framework, fields, customFields, activeModifiers)}
            disabled={!prompt}
            title="Descargar .json"
            className="p-1.5 rounded text-gray-500 hover:text-gray-300 hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <FileJson className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleCopyLink}
            disabled={!prompt}
            title="Copiar link compartible"
            className="p-1.5 rounded text-gray-500 hover:text-gray-300 hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            {linkCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={handleCopy}
            disabled={!prompt}
            className={clsx(
              'flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all',
              prompt
                ? copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-violet-600 hover:bg-violet-500 text-white'
                : 'bg-gray-800 text-gray-600 cursor-not-allowed'
            )}
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copiado' : 'Copiar'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 min-h-0">
        {prompt ? (
          <pre className="font-mono text-xs text-gray-300 leading-relaxed whitespace-pre-wrap break-words">
            {prompt}
          </pre>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="w-12 h-12 rounded-2xl bg-gray-800 flex items-center justify-center mb-3">
              <FileText className="w-6 h-6 text-gray-600" />
            </div>
            <p className="text-sm text-gray-500">Completá los campos para ver el prompt</p>
            <p className="text-xs text-gray-700 mt-1">El preview se actualiza en tiempo real</p>
          </div>
        )}
      </div>
    </div>
  )
}
