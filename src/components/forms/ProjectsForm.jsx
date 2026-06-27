import { Plus, Trash2 } from 'lucide-react'
import { Field, inputClass, textareaClass, SectionCard } from './shared.jsx'
import { emptyProject } from '../../data/initialResume.js'

export default function ProjectsForm({ value, onChange }) {
  function updateEntry(id, patch) {
    onChange(value.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  }
  function addEntry() {
    onChange([...value, emptyProject()])
  }
  function removeEntry(id) {
    onChange(value.filter((p) => p.id !== id))
  }

  return (
    <SectionCard
      title="Projects"
      description="Optional, but strengthens technical resumes — especially useful if you're early-career."
      action={
        <button onClick={addEntry} className="btn-primary flex items-center gap-1 px-2.5 py-1.5 text-xs">
          <Plus size={14} /> Add project
        </button>
      }
    >
      {value.length === 0 && <p className="text-sm text-zinc-500">No projects added yet.</p>}

      <div className="space-y-4">
        {value.map((p) => (
          <div key={p.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-zinc-300">Project</p>
              <button onClick={() => removeEntry(p.id)} className="text-zinc-500 hover:text-red-400">
                <Trash2 size={15} />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Name">
                <input className={inputClass} value={p.name} onChange={(e) => updateEntry(p.id, { name: e.target.value })} placeholder="ATS Resume Builder" />
              </Field>
              <Field label="Tech used">
                <input className={inputClass} value={p.tech} onChange={(e) => updateEntry(p.id, { tech: e.target.value })} placeholder="React, Node.js" />
              </Field>
              <Field label="Link" hint="Optional">
                <input className={inputClass} value={p.link} onChange={(e) => updateEntry(p.id, { link: e.target.value })} placeholder="github.com/you/project" />
              </Field>
            </div>
            <div className="mt-3">
              <Field label="Description">
                <textarea
                  className={textareaClass}
                  rows={2}
                  value={p.description}
                  onChange={(e) => updateEntry(p.id, { description: e.target.value })}
                  placeholder="Built a full-stack resume builder with live ATS scoring and AI-generated summaries…"
                />
              </Field>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}
