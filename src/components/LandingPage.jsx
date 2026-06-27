import { ArrowRight, Sparkles, Target, FileDown, Gauge, CheckCircle2, Zap, FileText } from 'lucide-react'

const FEATURES = [
  {
    icon: Gauge,
    title: 'Live ATS Score',
    description: 'A 0-100 score that updates as you type, with a clear pass/warn/fail checklist so you know exactly what to fix.',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Writing',
    description: 'Generate a keyword-rich professional summary and get role-specific skill suggestions in one click.',
  },
  {
    icon: Target,
    title: 'Job Match Analyzer',
    description: 'Paste any job description and instantly see which keywords your resume covers -- click any missing keyword to add it instantly.',
  },
  {
    icon: FileText,
    title: '1-Page Guaranteed',
    description: 'Live indicator shows if your resume fits on one page. Auto-fit mode scales it down perfectly at download -- no manual tweaking.',
  },
  {
    icon: FileDown,
    title: 'Instant PDF',
    description: 'Export a clean, single-column, ATS-safe PDF in one click. No formatting fights, no broken templates.',
  },
]

const COMPARISON = [
  { name: 'Resume.io', price: '$24.95/mo', highlight: false },
  { name: 'Enhancv', price: '$16.58/mo', highlight: false },
  { name: 'ResumeTailor AI', price: '$29/mo', highlight: false },
  { name: 'ATSReady', price: 'Free (limited time)', highlight: true },
]

function GlowBlobs() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-brand-600/30 blur-3xl" />
      <div className="absolute -right-32 top-20 h-[24rem] w-[24rem] rounded-full bg-fuchsia-600/20 blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-[20rem] w-[20rem] rounded-full bg-violet-500/15 blur-3xl" />
    </div>
  )
}

function MockResumeCard() {
  return (
    <div className="relative mx-auto w-full max-w-sm rotate-2 rounded-2xl bg-white p-6 shadow-glow-lg transition duration-500 hover:rotate-0">
      <div className="absolute -right-4 -top-4 flex items-center gap-1.5 rounded-full bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-emerald-400 shadow-glow ring-1 ring-emerald-400/30">
        <CheckCircle2 size={14} /> ATS Score 94
      </div>
      <div className="h-3 w-2/3 rounded bg-zinc-800" />
      <div className="mt-2 h-2 w-1/3 rounded bg-zinc-300" />
      <div className="mt-4 space-y-1.5">
        <div className="h-2 w-full rounded bg-zinc-200" />
        <div className="h-2 w-5/6 rounded bg-zinc-200" />
        <div className="h-2 w-4/6 rounded bg-zinc-200" />
      </div>
      <div className="mt-4 h-2 w-1/4 rounded bg-zinc-800" />
      <div className="mt-2 space-y-1.5">
        <div className="h-2 w-full rounded bg-zinc-200" />
        <div className="h-2 w-3/4 rounded bg-zinc-200" />
      </div>
      <div className="mt-4 flex gap-1.5">
        {['React', 'Python', 'AWS', 'SQL'].map((s) => (
          <span key={s} className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-medium text-violet-700">
            {s}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function LandingPage({ onStart, onImportClick }) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-950 text-zinc-100">
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-6 sm:px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-fuchsia-500 shadow-glow">
            <Zap size={18} className="text-white" />
          </div>
          <span className="text-base font-semibold">ATSReady</span>
        </div>
        <nav className="hidden items-center gap-8 text-sm text-zinc-400 sm:flex">
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#pricing" className="hover:text-white">Pricing</a>
        </nav>
        <button onClick={onStart} className="btn-primary text-sm">
          Build My Resume
        </button>
      </header>

      <section className="relative px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
        <GlowBlobs />
        <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-brand-300">
              <Sparkles size={13} /> Free for a limited time -- no sign-up required
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Build a resume that gets <span className="bg-gradient-to-r from-brand-400 to-fuchsia-400 bg-clip-text text-transparent">past the bots</span> -- and in front of humans.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-400">
              Over 80% of companies filter resumes with ATS software before a recruiter ever sees them. Build yours with live ATS scoring,
              AI-powered writing, 1-page auto-fit, and instant PDF export -- for less than the price of a coffee.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button onClick={onStart} className="btn-primary flex items-center gap-2 px-6 py-3 text-base">
                Build My Resume <ArrowRight size={18} />
              </button>
              <button onClick={onImportClick} className="btn-ghost text-sm">
                Already have a resume? Import it
              </button>
            </div>
            <p className="mt-3 text-sm text-zinc-500">No sign-up required to start</p>
          </div>
          <MockResumeCard />
        </div>
      </section>

      <section id="features" className="relative px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="text-2xl font-bold sm:text-3xl">Everything you need, nothing you're paying $20/month for</h2>
            <p className="mt-3 text-zinc-400">Built specifically for job seekers who want results without a subscription.</p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div key={title} className="glass-panel rounded-2xl p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/20 to-fuchsia-500/20 text-brand-300 ring-1 ring-brand-500/30">
                  <Icon size={18} />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-white">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="relative px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">Same result. A fraction of the price.</h2>
          <p className="mt-3 text-zinc-400">No monthly fees. Pay once, download your resume, done.</p>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {COMPARISON.map((c) => (
              <div
                key={c.name}
                className={`rounded-2xl p-5 ${
                  c.highlight
                    ? 'border border-brand-400/50 bg-gradient-to-b from-brand-500/15 to-fuchsia-500/10 shadow-glow'
                    : 'glass-panel'
                }`}
              >
                <p className={`text-sm font-medium ${c.highlight ? 'text-brand-200' : 'text-zinc-400'}`}>{c.name}</p>
                <p className={`mt-2 text-xl font-bold ${c.highlight ? 'text-white' : 'text-zinc-300'}`}>{c.price}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative px-4 py-20 sm:px-6">
        <div className="glass-panel mx-auto max-w-3xl rounded-3xl p-10 text-center shadow-glow">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to build a resume that gets you hired?</h2>
          <p className="mt-3 text-zinc-400">Takes about 10 minutes. Costs less than your coffee.</p>
          <button onClick={onStart} className="btn-primary mx-auto mt-7 flex items-center gap-2 px-7 py-3 text-base">
            Build My Resume <ArrowRight size={18} />
          </button>
        </div>
      </section>

      <footer className="relative border-t border-white/10 px-4 py-8 text-center text-xs text-zinc-500 sm:px-6">
        ATSReady -- built for STEM/international job seekers. Not affiliated with any ATS vendor.
      </footer>
    </div>
  )
}
