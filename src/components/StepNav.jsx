import { User, FileText, Briefcase, GraduationCap, Sparkles, FolderGit2, Target } from 'lucide-react'

export const SECTIONS = [
  { id: 'personal', label: 'Personal', icon: User },
  { id: 'summary', label: 'Summary', icon: FileText },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'skills', label: 'Skills', icon: Sparkles },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'jobmatch', label: 'Job Match', icon: Target },
]

export default function StepNav({ active, onChange }) {
  return (
    <nav className="glass-panel flex gap-1 overflow-x-auto rounded-xl p-1 sm:flex-col sm:gap-0.5 sm:overflow-visible">
      {SECTIONS.map(({ id, label, icon: Icon }) => {
        const isActive = active === id
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition sm:w-full ${
              isActive
                ? 'bg-gradient-to-r from-brand-500/20 to-fuchsia-500/20 text-brand-200 ring-1 ring-brand-400/30'
                : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        )
      })}
    </nav>
  )
}
