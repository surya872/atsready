import { Zap, Eye, Pencil, Download } from 'lucide-react'

export default function Header({ mode, onToggleMode, onDownloadClick, downloading, onLogoClick }) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-zinc-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button onClick={onLogoClick} className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-fuchsia-500 shadow-glow">
            <Zap size={18} className="text-white" />
          </div>
          <div className="text-left leading-tight">
            <p className="text-base font-semibold text-white">ATSReady</p>
            <p className="text-xs text-zinc-500">ATS-friendly resume builder</p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleMode}
            className="hidden items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.08] sm:flex"
          >
            {mode === 'edit' ? <Eye size={16} /> : <Pencil size={16} />}
            {mode === 'edit' ? 'Preview' : 'Edit'}
          </button>
          <button onClick={onDownloadClick} disabled={downloading} className="btn-primary relative flex items-center gap-1.5">
            <Download size={16} />
            {downloading ? 'Preparing…' : 'Download PDF'}
            {!downloading && (
              <span className="absolute -right-2 -top-2 rounded-full bg-emerald-400 px-1.5 py-0.5 text-[10px] font-bold leading-none text-zinc-900">
                FREE
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
