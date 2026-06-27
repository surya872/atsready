import { Plus, Trash2 } from 'lucide-react'
import { Field, inputClass, textareaClass, SectionCard } from './shared.jsx'
import { emptyExperience } from '../../data/initialResume.js'

export default function ExperienceForm({ value, onChange }) {
  function updateEntry(id, patch) {
    onChange(value.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  }
  function updateBullet(id, index, text) {
    const entry = value.find((e) => e.id === id)
    const bullets = [...entry.bullets]
    bullets[index] = text
    updateEntry(id, { bullets })
  }
  function addBullet(id) {
    const entry = value.find((e) => e.id === id)
    updateEntry(id, { bullets: [...entry.bullets, ''] })
  }
  function removeBullet(id, index) {
    const entry = value.find((e) => e.id === id)
    updateEntry(id, { bullets: entry.bullets.filter((_, i) => i !== index) })
  }
  function addEntry() {
    onChange([...value, emptyExperience()])
  }
  function removeEntry(id) {
    onChange(value.filter((e) => e.id !== id))
  }

  return (
    <SectionCard
      title="Work Experience"
      description="Use strong action verbs and quantify results where possible (numbers, %, $)."
      action={
        <button onClick={addEntry} className="btn-primary flex items-center gap-1 px-2.5 py-1.5 text-xs">
          <Plus size={14} /> Add role
        </button>
      }
    >
      {value.length === 0 && <p className="text-sm text-zinc-500">No experience added yet.</p>}

      <div className="space-y-5">
        {value.map((exp) => (
          <div key={exp.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-zinc-300">Role</p>
              <button onClick={() => removeEntry(exp.id)} className="text-zinc-500 hover:text-red-400">
                <Trash2 size={15} />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Job title">
                <input className={inputClass} value={exp.role} onChange={(e) => updateEntry(exp.id, { role: e.target.value })} placeholder="Software Engineer" />
              </Field>
              <Field label="Company">
                <input className={inputClass} value={exp.company} onChange={(e) => updateEntry(exp.id, { company: e.target.value })} placeholder="Acme Corp" />
              </Field>
              <Field label="Location">
                <input className={inputClass} value={exp.location} onChange={(e) => updateEntry(exp.id, { location: e.target.value })} placeholder="Remote" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Start">
                  <input className={inputClass} value={exp.startDate} onChange={(e) => updateEntry(exp.id, { startDate: e.target.value })} placeholder="Jan 2023" />
                </Field>
                <Field label="End">
                  <input
                    className={inputClass}
                    value={exp.current ? '' : exp.endDate}
                    disabled={exp.current}
                    onChange={(e) => updateEntry(exp.id, { endDate: e.target.value })}
                    placeholder={exp.current ? 'Present' : 'Dec 2024'}
                  />
                </Field>
              </div>
            </div>
            <label className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
              <input type="checkbox" checked={exp.current} onChange={(e) => updateEntry(exp.id, { current: e.target.checked })} />
              I currently work here
            </label>

            <div className="mt-3">
              <span className="mb-1 block text-sm font-medium text-zinc-300">Bullet points</span>
              <div className="space-y-2">
                {exp.bullets.map((b, i) => (
                  <div key={i} className="flex gap-2">
                    <textarea
                      className={textareaClass + ' flex-1'}
                      rows={2}
                      value={b}
                      onChange={(e) => updateBullet(exp.id, i, e.target.value)}
                      placeholder="Led migration of legacy services, reducing infra costs by 30%"
                    />
                    <button onClick={() => removeBullet(exp.id, i)} className="self-start text-zinc-500 hover:text-red-400">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <button onClick={() => addBullet(exp.id)} className="mt-2 flex items-center gap-1 text-xs font-medium text-brand-300 hover:text-brand-200">
                <Plus size={13} /> Add bullet
              </button>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}
