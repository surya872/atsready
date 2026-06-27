import { useState } from 'react'
import { Target, Plus, CheckCircle2 } from 'lucide-react'
import { textareaClass, SectionCard } from './shared.jsx'
import { analyzeJobMatch } from '../../lib/jdAnalyzer.js'

export default function JobMatchForm({ resume, onAddSkill }) {
  const [jdText, setJdText] = useState('')
  const [result, setResult] = useState(null)
  const [added, setAdded] = useState(new Set())

  function handleAnalyze() {
    setResult(analyzeJobMatch(jdText, resume))
    setAdded(new Set())
  }

  function handleAdd(skill) {
    onAddSkill(skill)
    setAdded((prev) => new Set([...prev, skill]))
  }

  const currentSkills = new Set(resume.skills.map((s) => s.toLowerCase()))

  function AddableKeyword({ keyword, color }) {
    const isOnResume = currentSkills.has(keyword.toLowerCase())
    const justAdded = added.has(keyword)

    const base = {
      red: 'bg-red-500/10 text-red-300 ring-red-400/20',
      zinc: 'bg-white/[0.06] text-zinc-400 ring-white/10',
    }[color]

    if (isOnResume || justAdded) {
      return (
        <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ring-1 bg-emerald-500/10 text-emerald-300 ring-emerald-400/20`}>
          <CheckCircle2 size={11} />
          {keyword}
        </span>
      )
    }

    return (
      <button
        onClick={() => handleAdd(keyword)}
        className={`group flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ring-1 transition hover:ring-brand-400/40 hover:bg-brand-500/10 hover:text-brand-300 ${base}`}
        title={`Add "${keyword}" to your skills`}
      >
        <Plus size={11} className="opacity-60 group-hover:opacity-100" />
        {keyword}
      </button>
    )
  }

  return (
    <SectionCard
      title="Job Match"
      description="Paste a job description to see which ATS keywords your resume already covers — and which it's missing."
    >
      <textarea
        className={textareaClass}
        rows={7}
        value={jdText}
        onChange={(e) => setJdText(e.target.value)}
        placeholder="Paste the full job description here…"
      />
      <button
        onClick={handleAnalyze}
        disabled={!jdText.trim()}
        className="btn-primary mt-3 flex items-center gap-1.5"
      >
        <Target size={15} /> Analyze match
      </button>

      {result && (
        <div className="mt-5 space-y-4 border-t border-white/10 pt-4">
          <p className="text-sm font-semibold text-zinc-200">{result.coverage}% keyword coverage</p>

          {result.matched.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-400">On your resume</p>
              <div className="flex flex-wrap gap-1.5">
                {result.matched.map((k) => (
                  <span key={k} className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-400/20">
                    {k}
                  </span>
                ))}
              </div>
            </div>
          )}

          {result.missing.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-red-400">
                Missing — click to add to your skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {result.missing.map((k) => (
                  <AddableKeyword key={k} keyword={k} color="red" />
                ))}
              </div>
            </div>
          )}

          {result.extraTerms.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Other frequent terms — click to add
              </p>
              <div className="flex flex-wrap gap-1.5">
                {result.extraTerms.map((k) => (
                  <AddableKeyword key={k} keyword={k} color="zinc" />
                ))}
              </div>
            </div>
          )}

          {result.matched.length === 0 && result.missing.length === 0 && (
            <p className="text-sm text-zinc-500">No strong keyword matches found — try pasting more of the job posting.</p>
          )}
        </div>
      )}
    </SectionCard>
  )
}
