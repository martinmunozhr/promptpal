import { clsx } from 'clsx'
import type { PromptFields, ImageModel } from '../types'

interface ImagePromptBuilderProps {
  fields: PromptFields
  onFieldChange: (key: string, value: string) => void
}

const MODELS: { id: ImageModel; label: string; badge: string }[] = [
  { id: 'midjourney', label: 'Midjourney', badge: 'MJ' },
  { id: 'dalle', label: 'DALL·E 3', badge: 'DE' },
  { id: 'stablediffusion', label: 'Stable Diffusion', badge: 'SD' },
  { id: 'flux', label: 'Flux', badge: 'FX' },
  { id: 'ideogram', label: 'Ideogram', badge: 'IG' },
]

const STYLE_CHIPS = [
  'fotorrealismo', 'oil painting', 'watercolor', 'anime', 'concept art',
  'illustration', 'cinematic', '3D render', 'pixel art', 'sketch',
  'impressionism', 'surrealism', 'minimalist',
]

const LIGHTING_CHIPS = [
  'golden hour', 'dramatic shadows', 'studio lighting', 'neon lights',
  'soft diffused', 'backlit', 'moonlight', 'candlelight', 'volumetric',
]

const MOOD_CHIPS = [
  'epic', 'cozy', 'mysterious', 'melancholic', 'energetic',
  'ethereal', 'dark', 'whimsical', 'photographic',
]

function Field({ label, value, onChange, placeholder, multiline, optional }: {
  label: string; value: string; onChange: (v: string) => void
  placeholder: string; multiline?: boolean; optional?: boolean
}) {
  return (
    <div className="space-y-1">
      <label className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
        <span className="text-violet-400 font-mono text-[10px] uppercase tracking-wider bg-violet-950/50 px-1.5 py-0.5 rounded">
          {label}
        </span>
        {optional && <span className="text-gray-600 text-[10px]">opcional</span>}
      </label>
      {multiline ? (
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          rows={3}
          className="w-full px-3 py-2 text-sm bg-gray-800/50 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent resize-none"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full px-3 py-2 text-sm bg-gray-800/50 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent"
        />
      )}
    </div>
  )
}

function ChipRow({ chips, fieldKey, fields, onFieldChange }: {
  chips: string[]; fieldKey: string; fields: PromptFields; onFieldChange: (k: string, v: string) => void
}) {
  const toggle = (chip: string) => {
    const current = fields[fieldKey] || ''
    const list = current.split(',').map(s => s.trim()).filter(Boolean)
    const idx = list.indexOf(chip)
    const next = idx >= 0 ? list.filter((_, i) => i !== idx) : [...list, chip]
    onFieldChange(fieldKey, next.join(', '))
  }
  const current = (fields[fieldKey] || '').split(',').map(s => s.trim())

  return (
    <div className="flex flex-wrap gap-1.5 mt-1">
      {chips.map(chip => (
        <button
          key={chip}
          onClick={() => toggle(chip)}
          className={clsx(
            'px-2 py-0.5 rounded-full text-[11px] border transition-all',
            current.includes(chip)
              ? 'bg-violet-900/60 border-violet-500 text-violet-200'
              : 'bg-gray-800 border-gray-700 text-gray-500 hover:border-gray-600 hover:text-gray-300'
          )}
        >
          {chip}
        </button>
      ))}
    </div>
  )
}

export function ImagePromptBuilder({ fields, onFieldChange }: ImagePromptBuilderProps) {
  const model = (fields['imageModel'] || 'midjourney') as ImageModel
  const f = (k: string) => fields[k] || ''
  const set = (k: string) => (v: string) => onFieldChange(k, v)

  const isMJ = model === 'midjourney'
  const isSD = model === 'stablediffusion' || model === 'flux'
  const isIdeogram = model === 'ideogram'

  return (
    <div className="space-y-5">
      {/* Model selector */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Modelo</label>
        <div className="flex flex-wrap gap-2">
          {MODELS.map(m => (
            <button
              key={m.id}
              onClick={() => onFieldChange('imageModel', m.id)}
              className={clsx(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                model === m.id
                  ? 'bg-violet-600 text-white shadow-sm shadow-violet-900'
                  : 'bg-gray-800 text-gray-400 hover:text-gray-200 hover:bg-gray-700'
              )}
            >
              <span className={clsx(
                'text-[9px] font-bold px-1 py-0.5 rounded',
                model === m.id ? 'bg-white/20' : 'bg-gray-700'
              )}>
                {m.badge}
              </span>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sujeto — siempre visible */}
      <div className="space-y-1">
        <label className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
          <span className="text-violet-400 font-mono text-[10px] uppercase tracking-wider bg-violet-950/50 px-1.5 py-0.5 rounded">
            Sujeto / Escena
          </span>
        </label>
        <textarea
          value={f('subject')}
          onChange={e => onFieldChange('subject', e.target.value)}
          placeholder="Describí el sujeto o escena principal con el mayor detalle visual posible. Ej: a cyberpunk samurai standing on a rooftop at night, rain falling, neon signs reflected in puddles"
          rows={3}
          className="w-full px-3 py-2 text-sm bg-gray-800/50 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent resize-none"
        />
      </div>

      {/* Estilo */}
      <div className="space-y-1">
        <label className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
          <span className="text-violet-400 font-mono text-[10px] uppercase tracking-wider bg-violet-950/50 px-1.5 py-0.5 rounded">
            Estilo artístico
          </span>
          <span className="text-gray-600 text-[10px]">opcional</span>
        </label>
        <input
          type="text"
          value={f('style')}
          onChange={e => onFieldChange('style', e.target.value)}
          placeholder="Ej: oil painting, cinematic photography, anime, concept art"
          className="w-full px-3 py-2 text-sm bg-gray-800/50 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent"
        />
        <ChipRow chips={STYLE_CHIPS} fieldKey="style" fields={fields} onFieldChange={onFieldChange} />
      </div>

      {/* Iluminación */}
      <div className="space-y-1">
        <label className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
          <span className="text-violet-400 font-mono text-[10px] uppercase tracking-wider bg-violet-950/50 px-1.5 py-0.5 rounded">
            Iluminación
          </span>
          <span className="text-gray-600 text-[10px]">opcional</span>
        </label>
        <input
          type="text"
          value={f('lighting')}
          onChange={e => onFieldChange('lighting', e.target.value)}
          placeholder="Ej: golden hour, dramatic shadows, neon lights"
          className="w-full px-3 py-2 text-sm bg-gray-800/50 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent"
        />
        <ChipRow chips={LIGHTING_CHIPS} fieldKey="lighting" fields={fields} onFieldChange={onFieldChange} />
      </div>

      {/* Composición y Mood en grid */}
      <div className="grid grid-cols-2 gap-4">
        <Field label="Composición" value={f('composition')} onChange={set('composition')}
          placeholder="Ej: close-up portrait, bird eye view, rule of thirds" optional />
        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
            <span className="text-violet-400 font-mono text-[10px] uppercase tracking-wider bg-violet-950/50 px-1.5 py-0.5 rounded">
              Mood
            </span>
            <span className="text-gray-600 text-[10px]">opcional</span>
          </label>
          <input
            type="text"
            value={f('mood')}
            onChange={e => onFieldChange('mood', e.target.value)}
            placeholder="Ej: epic, melancholic, cozy"
            className="w-full px-3 py-2 text-sm bg-gray-800/50 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent"
          />
          <ChipRow chips={MOOD_CHIPS} fieldKey="mood" fields={fields} onFieldChange={onFieldChange} />
        </div>
      </div>

      {/* Paleta de colores + Detalles extra */}
      <div className="grid grid-cols-2 gap-4">
        <Field label="Paleta de colores" value={f('colorPalette')} onChange={set('colorPalette')}
          placeholder="Ej: muted tones, vibrant neon, monochromatic blue" optional />
        <Field label="Detalles extra" value={f('details')} onChange={set('details')}
          placeholder="Ej: 8K, hyperdetailed, trending on ArtStation" optional />
      </div>

      {/* Prompt negativo — SD/Flux */}
      {isSD && (
        <Field label="Prompt negativo" value={f('negativePrompt')} onChange={set('negativePrompt')}
          placeholder="Ej: blurry, deformed, ugly, low quality, watermark, text" multiline optional />
      )}

      {/* Parámetros Midjourney */}
      {isMJ && (
        <div className="space-y-3 p-3 rounded-lg bg-gray-900 border border-gray-800">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Parámetros Midjourney</p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="--ar (aspect ratio)" value={f('mjAspectRatio')} onChange={set('mjAspectRatio')}
              placeholder="16:9 / 1:1 / 9:16" optional />
            <Field label="--v (versión)" value={f('mjVersion')} onChange={set('mjVersion')}
              placeholder="6.1 / 6 / 5.2" optional />
            <Field label="--q (quality)" value={f('mjQuality')} onChange={set('mjQuality')}
              placeholder="1 / 2" optional />
            <Field label="--stylize" value={f('mjStylize')} onChange={set('mjStylize')}
              placeholder="100 / 250 / 750" optional />
          </div>
          <Field label="--style" value={f('mjStyle')} onChange={set('mjStyle')}
            placeholder="raw / scenic / cute / expressive" optional />
        </div>
      )}

      {/* Parámetros SD/Flux */}
      {isSD && (
        <div className="space-y-3 p-3 rounded-lg bg-gray-900 border border-gray-800">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            Parámetros {model === 'flux' ? 'Flux' : 'Stable Diffusion'}
          </p>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Steps" value={f('sdSteps')} onChange={set('sdSteps')}
              placeholder="20 / 30 / 50" optional />
            <Field label="CFG Scale" value={f('sdCfg')} onChange={set('sdCfg')}
              placeholder="7 / 9 / 12" optional />
            <Field label="Aspect" value={f('sdAspect')} onChange={set('sdAspect')}
              placeholder="1:1 / 16:9" optional />
          </div>
          {model === 'stablediffusion' && (
            <Field label="Sampler" value={f('sdSampler')} onChange={set('sdSampler')}
              placeholder="Euler a / DPM++ 2M Karras / DDIM" optional />
          )}
        </div>
      )}

      {/* Parámetros Ideogram */}
      {isIdeogram && (
        <div className="space-y-3 p-3 rounded-lg bg-gray-900 border border-gray-800">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Parámetros Ideogram</p>
          <Field label="Style type" value={f('ideogramStyle')} onChange={set('ideogramStyle')}
            placeholder="GENERAL / REALISTIC / DESIGN / RENDER_3D / ANIME" optional />
        </div>
      )}
    </div>
  )
}
