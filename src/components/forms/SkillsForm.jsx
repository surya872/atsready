import { useState } from 'react'
import { Sparkles, Loader2, X, Plus } from 'lucide-react'
import { Field, inputClass, SectionCard } from './shared.jsx'
import { suggestSkills } from '../../lib/api.js'
import { buildFallbackSkillSuggestions } from '../../shared/fallbacks.js'

export default function SkillsForm({ resume, onChange }) {
  const [jobTitle, setJobTitle] = useState(resume.personalInfo.title || '')
  const [newSkill, setNewSkill] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const skills = resume.skills

  function addSkill(skill) {
    const trimmed = skill.trim()
    if (!trimmed || skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) return
    onChange([...skills, trimmed])
    setSuggestions((prev) => prev.filter((s) => s.skill.toLowerCase() !== trimmed.toLowerCase()))
  }
  function removeSkill(skill) {
    onChange(skills.filter((s) => s !== skill))
  }

  async function handleSuggest() {
    setLoading(true)
    setError('')
    const payload = { jobTitle, jobDescription: '', currentSkills: skills }
    try {
      const { suggestions } = await suggestSkills(payload)
      setSuggestions(suggestions)
    } catch (err) {
      setError('AI service unavailable — used offline suggestions instead.')
      setSuggestions(buildFallbackSkillSuggestions(payload))
    } finally {
      setLoading(false)
    }
  }

  return (
    <SectionCard title="Skills" description="Aim for 8-15 relevant keywords — this is what ATS keyword filters scan first.">
      <Field label="Add a skill">
        <div className="flex gap-2">
          <input
            className={inputClass}
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addSkill(newSkill)
                setNewSkill('')
              }
            }}
            placeholder="e.g. Python"
          />
          <button
            onClick={() => {
              addSkill(newSkill)
              setNewSkill('')
            }}
            className="btn-primary flex items-center gap-1 px-3"
          >
            <Plus size={15} />
          </button>
        </div>
      </Field>

      {skills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {skills.map((s) => (
            <span key={s} className="flex items-center gap-1 rounded-full bg-brand-500/15 px-3 py-1 text-xs font-medium text-brand-200 ring-1 ring-brand-400/20">
              {s}
              <button onClick={() => removeSkill(s)} className="text-brand-400 hover:text-brand-200">
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="mt-5 border-t border-white/10 pt-4">
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Field label="Job title to suggest skills for">
              <input className={inputClass} value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Data Analyst" />
            </Field>
          </div>
          <button
            onClick={handleSuggest}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-brand-400/30 bg-brand-500/10 px-3 py-2 text-sm font-medium text-brand-300 transition hover:bg-brand-500/20 disabled:opacity-60"
          >
            {loading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
            {loading ? 'Thinking…' : 'Suggest skills'}
          </button>
        </div>
        {error && <p className="mt-1.5 text-xs text-amber-400">{error}</p>}

        {suggestions.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s.skill}
                onClick={() => addSkill(s.skill)}
                title={s.reason}
                className="flex items-center gap-1 rounded-full border border-dashed border-white/15 px-3 py-1 text-xs font-medium text-zinc-400 transition hover:border-brand-400/50 hover:text-brand-200"
              >
                <Plus size={12} /> {s.skill}
              </button>
            ))}
          </div>
        )}
      </div>
    </SectionCard>
  )
}
