import { useState } from 'react'
import { Sparkles, Loader2 } from 'lucide-react'
import { Field, inputClass, textareaClass, SectionCard } from './shared.jsx'
import { generateSummary } from '../../lib/api.js'
import { buildFallbackSummary } from '../../shared/fallbacks.js'

export default function SummaryForm({ resume, onChange }) {
  const [targetRole, setTargetRole] = useState(resume.personalInfo.title || '')
  const [years, setYears] = useState('')
  const [topSkills, setTopSkills] = useState(resume.skills.slice(0, 5).join(', '))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleGenerate() {
    setLoading(true)
    setError('')
    const payload = {
      fullName: resume.personalInfo.fullName,
      targetRole: targetRole || resume.personalInfo.title,
      yearsExperience: years,
      topSkills: topSkills.split(',').map((s) => s.trim()).filter(Boolean),
    }
    try {
      const { summary } = await generateSummary(payload)
      onChange(summary)
    } catch (err) {
      setError('AI service unavailable — used an offline template instead.')
      onChange(buildFallbackSummary(payload))
    } finally {
      setLoading(false)
    }
  }

  return (
    <SectionCard
      title="Professional Summary"
      description="2-3 sentences. This is one of the first things both ATS and recruiters scan."
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Field label="Target role">
          <input className={inputClass} value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="Software Engineer" />
        </Field>
        <Field label="Years of experience">
          <input className={inputClass} value={years} onChange={(e) => setYears(e.target.value)} placeholder="3" />
        </Field>
        <Field label="Top skills" hint="Comma-separated">
          <input className={inputClass} value={topSkills} onChange={(e) => setTopSkills(e.target.value)} placeholder="React, Python, AWS" />
        </Field>
      </div>

      <button
        onClick={handleGenerate}
        disabled={loading}
        className="mt-3 flex items-center gap-1.5 rounded-lg border border-brand-400/30 bg-brand-500/10 px-3 py-2 text-sm font-medium text-brand-300 transition hover:bg-brand-500/20 disabled:opacity-60"
      >
        {loading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
        {loading ? 'Generating…' : 'Generate with AI'}
      </button>
      {error && <p className="mt-1.5 text-xs text-amber-400">{error}</p>}

      <div className="mt-4">
        <Field label="Summary">
          <textarea
            className={textareaClass}
            rows={4}
            value={resume.summary}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Write or generate a concise, keyword-rich summary…"
          />
        </Field>
      </div>
    </SectionCard>
  )
}
