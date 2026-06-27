import { Field, inputClass, SectionCard } from './shared.jsx'

export default function PersonalInfoForm({ value, onChange }) {
  function set(key, val) {
    onChange({ ...value, [key]: val })
  }

  return (
    <SectionCard title="Personal Information" description="The basics ATS systems and recruiters look for first.">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Full name">
          <input className={inputClass} value={value.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Jane Doe" />
        </Field>
        <Field label="Target job title">
          <input className={inputClass} value={value.title} onChange={(e) => set('title', e.target.value)} placeholder="Software Engineer" />
        </Field>
        <Field label="Email">
          <input className={inputClass} value={value.email} onChange={(e) => set('email', e.target.value)} placeholder="jane@email.com" />
        </Field>
        <Field label="Phone">
          <input className={inputClass} value={value.phone} onChange={(e) => set('phone', e.target.value)} placeholder="(555) 123-4567" />
        </Field>
        <Field label="Location">
          <input className={inputClass} value={value.location} onChange={(e) => set('location', e.target.value)} placeholder="Austin, TX" />
        </Field>
        <Field label="LinkedIn">
          <input className={inputClass} value={value.linkedin} onChange={(e) => set('linkedin', e.target.value)} placeholder="linkedin.com/in/janedoe" />
        </Field>
        <Field label="Portfolio / website" hint="Optional">
          <input className={inputClass} value={value.website} onChange={(e) => set('website', e.target.value)} placeholder="janedoe.dev" />
        </Field>
      </div>
    </SectionCard>
  )
}
