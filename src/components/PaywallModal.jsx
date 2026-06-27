import { useState } from 'react'
import { Lock, CheckCircle2, X, FileText } from 'lucide-react'

// PLACEHOLDER PAYMENT FLOW.
// This simulates the $0.99 purchase so the product flow is complete end to
// end. No real money moves here. To take real payments, replace `handlePay`
// with a call that creates a Stripe Checkout Session (server-side, using the
// business's own Stripe account) and redirect the user there instead of
// resolving locally. See README.md "Adding real payments" for the exact steps.
export default function PaywallModal({ open, onClose, onPaid, pageEstimate = 'fits' }) {
  const [status, setStatus] = useState('idle') // idle | processing | done
  const [fitToOne, setFitToOne] = useState(pageEstimate !== 'fits')

  if (!open) return null

  function handlePay() {
    setStatus('processing')
    setTimeout(() => {
      setStatus('done')
      setTimeout(() => {
        onPaid({ fitToOnePage: fitToOne })
        setStatus('idle')
      }, 600)
    }, 900)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="glass-panel relative w-full max-w-sm rounded-2xl bg-zinc-950/90 p-6 shadow-glow-lg">
        <button onClick={onClose} className="absolute right-4 top-4 text-zinc-500 hover:text-zinc-300">
          <X size={18} />
        </button>

        {status !== 'done' ? (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-500/20 to-fuchsia-500/20 text-brand-300 ring-1 ring-brand-400/30">
              <Lock size={22} />
            </div>
            <h3 className="mt-4 text-center text-lg font-semibold text-white">Unlock your PDF</h3>
            <p className="mt-1 text-center text-sm text-zinc-400">
              One-time payment to download this resume as a polished, ATS-ready PDF.
            </p>
            <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center">
              <p className="text-3xl font-bold text-white">$0.99</p>
              <p className="text-xs text-zinc-500">per resume download · no subscription</p>
            </div>

            {/* 1-page fit toggle */}
            <button
              onClick={() => setFitToOne((v) => !v)}
              className={`mt-4 flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
                fitToOne
                  ? 'border-brand-400/40 bg-brand-500/10 text-brand-200'
                  : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
              }`}
            >
              <FileText size={16} className="shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium">Fit to 1 page</p>
                <p className="text-xs opacity-70">Auto-scale content to fit on a single page</p>
              </div>
              <div className={`h-5 w-9 shrink-0 rounded-full transition-colors ${fitToOne ? 'bg-brand-500' : 'bg-white/10'}`}>
                <div className={`m-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${fitToOne ? 'translate-x-4' : 'translate-x-0'}`} />
              </div>
            </button>
            {pageEstimate === 'overflow' && !fitToOne && (
              <p className="mt-2 text-center text-[11px] text-amber-400">
                Your resume may spill to 2 pages — consider enabling fit to 1 page.
              </p>
            )}

            <button onClick={handlePay} disabled={status === 'processing'} className="btn-primary mt-4 w-full">
              {status === 'processing' ? 'Processing payment…' : 'Pay $0.99 & Download'}
            </button>
            <p className="mt-3 text-center text-[11px] text-zinc-600">
              Demo checkout — no payment is actually charged yet.
            </p>
          </>
        ) : (
          <div className="flex flex-col items-center py-4">
            <CheckCircle2 size={40} className="text-emerald-400" />
            <p className="mt-3 text-sm font-medium text-zinc-200">Payment confirmed — preparing your PDF…</p>
          </div>
        )}
      </div>
    </div>
  )
}
