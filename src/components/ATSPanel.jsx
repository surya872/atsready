import { CheckCircle2, AlertTriangle, XCircle, FileText } from 'lucide-react'

function ringColor(score) {
  if (score >= 80) return '#34d399' // emerald
  if (score >= 50) return '#fbbf24' // amber
  return '#f87171' // red
}

function StatusIcon({ status }) {
  if (status === 'pass') return <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
  if (status === 'warn') return <AlertTriangle size={16} className="shrink-0 text-amber-400" />
  return <XCircle size={16} className="shrink-0 text-red-400" />
}

const PAGE_FIT = {
  fits:       { label: 'Fits on 1 page',        color: 'text-emerald-400', bg: 'bg-emerald-500/10 ring-emerald-400/20', tip: 'Your resume content fits comfortably on a single page.' },
  borderline: { label: 'Close to 1 page',       color: 'text-amber-400',   bg: 'bg-amber-500/10 ring-amber-400/20',   tip: 'Getting close — trim a few bullets to stay on one page.' },
  overflow:   { label: 'May spill to 2 pages',  color: 'text-red-400',     bg: 'bg-red-500/10 ring-red-400/20',       tip: 'Consider trimming bullets, or use "Fit to 1 page" when downloading.' },
}

export default function ATSPanel({ result, jobMatch }) {
  const { score, checks, pageEstimate = 'fits' } = result
  const color = ringColor(score)
  const circumference = 2 * Math.PI * 42
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="glass-panel space-y-4 rounded-2xl p-5">
      <div className="flex items-center gap-4">
        <svg width="96" height="96" viewBox="0 0 96 96" className="shrink-0">
          <circle cx="48" cy="48" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
          <circle
            cx="48"
            cy="48"
            r="42"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 48 48)"
            style={{ transition: 'stroke-dashoffset 0.4s ease', filter: `drop-shadow(0 0 6px ${color}80)` }}
          />
          <text x="48" y="53" textAnchor="middle" fontSize="22" fontWeight="700" fill="#f4f4f5">
            {score}
          </text>
        </svg>
        <div>
          <p className="text-sm font-semibold text-white">ATS Score</p>
          <p className="text-xs text-zinc-500">Out of 100, updates live as you type</p>
          {jobMatch && jobMatch.coverage > 0 && (
            <p className="mt-1 text-xs font-medium text-brand-300">Job match: {jobMatch.coverage}% keyword coverage</p>
          )}
        </div>
      </div>

      {/* 1-page indicator */}
      <div className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ring-1 ${PAGE_FIT[pageEstimate].bg}`} title={PAGE_FIT[pageEstimate].tip}>
        <FileText size={13} className={PAGE_FIT[pageEstimate].color} />
        <span className={PAGE_FIT[pageEstimate].color}>{PAGE_FIT[pageEstimate].label}</span>
        {pageEstimate !== 'fits' && (
          <span className="ml-auto text-zinc-500">{PAGE_FIT[pageEstimate].tip}</span>
        )}
      </div>

      <div className="space-y-2.5 border-t border-white/10 pt-4">
        {checks.map((c) => (
          <div key={c.id} className="flex items-start gap-2">
            <StatusIcon status={c.status} />
            <div>
              <p className="text-sm font-medium text-zinc-200">
                {c.label} <span className="text-xs font-normal text-zinc-500">({c.points}/{c.maxPoints})</span>
              </p>
              <p className="text-xs text-zinc-500">{c.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
