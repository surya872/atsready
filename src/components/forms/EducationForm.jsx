import { Plus, Trash2 } from 'lucide-react'
import { Field, inputClass, SectionCard } from './shared.jsx'
import { emptyEducation } from '../../data/initialResume.js'

export default function EducationForm({ value, onChange }) {
  function updateEntry(id, patch) {
    onChange(value.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  }
  function addEntry() {
    onChange([...value, emptyEducation()])
  }
  function removeEntry(id) {
    onChange(value.filter((e) => e.id !== id))
  }

  return (
    <SectionCard
      title="Education"
      description="School, degree, and dates. GPA is optional."
      action={
        <button onClick={addEntry} className="btn-primary flex items-center gap-1 px-2.5 py-1.5 text-xs">
          <Plus size={14} /> Add education
        </button>
      }
    >
      {value.length === 0 && <p className="text-sm text-zinc-500">No education added yet.</p>}

      <div className="space-y-4">
        {value.map((ed) => (
          <div key={ed.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-zinc-300">Degree</p>
              <button onClick={() => removeEntry(ed.id)} className="text-zinc-500 hover:text-red-400">
                <Trash2 size={15} />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="School">
                <input className={inputClass} value={ed.school} onChange={(e) => updateEntry(ed.id, { school: e.target.value })} placeholder="University of Texas" />
              </Field>
              <Field label="Degree">
                <input className={inputClass} value={ed.degree} onChange={(e) => updateEntry(ed.id, { degree: e.target.value })} placeholder="M.S. Computer Science" />
              </Field>
              <Field label="Field of study">
                <input className={inputClass} value={ed.field} onChange={(e) => updateEntry(ed.id, { field: e.target.value })} placeholder="Computer Science" />
              </Field>
              <Field label="Location">
                <input className={inputClass} value={ed.location} onChange={(e) => updateEntry(ed.id, { location: e.target.value })} placeholder="Austin, TX" />
              </Field>
              <Field label="Start">
                <input className={inputClass} value={ed.startDate} onChange={(e) => updateEntry(ed.id, { startDate: e.target.value })} placeholder="Aug 2022" />
              </Field>
              <Field label="End">
                <input className={inputClass} value={ed.endDate} onChange={(e) => updateEntry(ed.id, { endDate: e.target.value })} placeholder="May 2024" />
              </Field>
              <Field label="GPA" hint="Optional">
                <input className={inputClass} value={ed.gpa} onChange={(e) => updateEntry(ed.id, { gpa: e.target.value })} placeholder="3.9" />
              </Field>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}
