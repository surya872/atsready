export function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-zinc-300">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-zinc-500">{hint}</span>}
    </label>
  )
}

export const inputClass = 'input-dark'

export const textareaClass = inputClass + ' resize-none'

export function SectionCard({ title, description, children, action }) {
  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-white">{title}</h2>
          {description && <p className="text-sm text-zinc-500">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}
