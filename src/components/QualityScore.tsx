import type { QualityCheck } from '../types'
import { CheckCircle2, XCircle } from 'lucide-react'
import { getScoreColor, getScoreLabel } from '../utils/qualityScore'
import { clsx } from 'clsx'

interface QualityScoreProps {
  score: number
  checks: QualityCheck[]
}

export function QualityScore({ score, checks }: QualityScoreProps) {
  const color = getScoreColor(score)
  const label = getScoreLabel(score)

  const circumference = 2 * Math.PI * 20
  const dashOffset = circumference * (1 - score / 100)

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="relative w-14 h-14 flex-shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="20" fill="none" stroke="#1f2937" strokeWidth="4" />
            <circle
              cx="24" cy="24" r="20" fill="none"
              stroke={score >= 80 ? '#34d399' : score >= 60 ? '#facc15' : score >= 40 ? '#fb923c' : '#f87171'}
              strokeWidth="4"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.5s ease' }}
            />
          </svg>
          <span className={clsx('absolute inset-0 flex items-center justify-center text-sm font-bold', color)}>
            {score}
          </span>
        </div>
        <div>
          <p className={clsx('font-semibold text-sm', color)}>{label}</p>
          <p className="text-xs text-gray-500">Quality score</p>
        </div>
      </div>

      <div className="space-y-1.5">
        {checks.map(check => (
          <div key={check.id} className="flex items-center gap-2">
            {check.passed
              ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
              : <XCircle className="w-3.5 h-3.5 text-gray-600 flex-shrink-0" />
            }
            <span className={clsx('text-xs', check.passed ? 'text-gray-400' : 'text-gray-600')}>
              {check.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
