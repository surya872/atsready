import { useMemo, useState } from 'react'
import Header from './components/Header.jsx'
import StepNav from './components/StepNav.jsx'
import ATSPanel from './components/ATSPanel.jsx'
import ResumePreview from './components/ResumePreview.jsx'
import PaywallModal from './components/PaywallModal.jsx'
import LandingPage from './components/LandingPage.jsx'
import ImportResumeModal from './components/ImportResumeModal.jsx'
import PersonalInfoForm from './components/forms/PersonalInfoForm.jsx'
import SummaryForm from './components/forms/SummaryForm.jsx'
import ExperienceForm from './components/forms/ExperienceForm.jsx'
import EducationForm from './components/forms/EducationForm.jsx'
import SkillsForm from './components/forms/SkillsForm.jsx'
import ProjectsForm from './components/forms/ProjectsForm.jsx'
import JobMatchForm from './components/forms/JobMatchForm.jsx'
import { initialResume } from './data/initialResume.js'
import { computeAtsScore } from './lib/atsScore.js'
import { exportResumeToPdf } from './lib/pdfExport.js'
import { Eye, Pencil } from 'lucide-react'

export default function App() {
  const [view, setView] = useState('landing') // 'landing' | 'builder'
  const [resume, setResume] = useState(initialResume)
  const [section, setSection] = useState('personal')
  const [mode, setMode] = useState('edit') // 'edit' | 'preview' (mobile-friendly toggle)
  const [paywallOpen, setPaywallOpen] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [importOpen, setImportOpen] = useState(false)

  const atsResult = useMemo(() => computeAtsScore(resume), [resume])

  function patch(key, value) {
    setResume((prev) => ({ ...prev, [key]: value }))
  }

  function handleDownloadClick() {
    handlePaid({ fitToOnePage: false })
  }

  async function handlePaid({ fitToOnePage = false } = {}) {
    setPaywallOpen(false)
    setDownloading(true)
    try {
      const filename = `${resume.personalInfo.fullName || 'resume'}-ATSReady.pdf`.replace(/\s+/g, '_')
      await exportResumeToPdf({ resume, filename, fitToOnePage })
    } catch (err) {
      console.error(err)
      alert('Something went wrong generating the PDF. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  function handleImported(parsedResume) {
    setResume({ ...initialResume, ...parsedResume })
    setSection('personal')
    setView('builder')
    setImportOpen(false)
  }

  if (view === 'landing') {
    return (
      <>
        <LandingPage onStart={() => setView('builder')} onImportClick={() => setImportOpen(true)} />
        <ImportResumeModal open={importOpen} onClose={() => setImportOpen(false)} onImported={handleImported} />
      </>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 bg-grid-glow">
      <Header
        mode={mode}
        onToggleMode={() => setMode((m) => (m === 'edit' ? 'preview' : 'edit'))}
        onDownloadClick={handleDownloadClick}
        downloading={downloading}
        onLogoClick={() => setView('landing')}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Mobile mode toggle */}
        <div className="mb-4 flex gap-2 sm:hidden">
          <button
            onClick={() => setMode('edit')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium ${mode === 'edit' ? 'bg-gradient-to-r from-brand-500 to-fuchsia-500 text-white' : 'glass-panel text-zinc-300'}`}
          >
            <Pencil size={15} /> Edit
          </button>
          <button
            onClick={() => setMode('preview')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium ${mode === 'preview' ? 'bg-gradient-to-r from-brand-500 to-fuchsia-500 text-white' : 'glass-panel text-zinc-300'}`}
          >
            <Eye size={15} /> Preview
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[200px_1fr_320px]">
          <div className="hidden lg:block">
            <StepNav active={section} onChange={setSection} />
          </div>

          <div className={mode === 'edit' ? 'block' : 'hidden lg:block'}>
            {mode === 'edit' ? (
              <div className="space-y-4">
                <div className="lg:hidden">
                  <StepNav active={section} onChange={setSection} />
                </div>
                {section === 'personal' && <PersonalInfoForm value={resume.personalInfo} onChange={(v) => patch('personalInfo', v)} />}
                {section === 'summary' && <SummaryForm resume={resume} onChange={(v) => patch('summary', v)} />}
                {section === 'experience' && <ExperienceForm value={resume.experience} onChange={(v) => patch('experience', v)} />}
                {section === 'education' && <EducationForm value={resume.education} onChange={(v) => patch('education', v)} />}
                {section === 'skills' && <SkillsForm resume={resume} onChange={(v) => patch('skills', v)} />}
                {section === 'projects' && <ProjectsForm value={resume.projects} onChange={(v) => patch('projects', v)} />}
                {section === 'jobmatch' && (
                  <JobMatchForm
                    resume={resume}
                    onAddSkill={(skill) => patch('skills', [...new Set([...resume.skills, skill])])}
                  />
                )}
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl shadow-glow-lg">
                <ResumePreview resume={resume} />
              </div>
            )}
          </div>

          <div className={mode === 'preview' ? 'block' : 'hidden lg:block'}>
            {mode === 'preview' ? (
              <ATSPanel result={atsResult} />
            ) : (
              <div className="space-y-6 lg:sticky lg:top-20">
                <ATSPanel result={atsResult} />
                <div className="hidden overflow-hidden rounded-2xl shadow-glow-lg lg:block">
                  <div className="max-h-[60vh] overflow-y-auto">
                    <ResumePreview resume={resume} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <PaywallModal open={paywallOpen} onClose={() => setPaywallOpen(false)} onPaid={handlePaid} pageEstimate={atsResult.pageEstimate} />
      <ImportResumeModal open={importOpen} onClose={() => setImportOpen(false)} onImported={handleImported} />

      {!importOpen && (
        <button
          onClick={() => setImportOpen(true)}
          className="fixed bottom-5 right-5 hidden items-center gap-1.5 rounded-full border border-white/10 bg-zinc-900/90 px-4 py-2.5 text-sm font-medium text-zinc-200 shadow-glow backdrop-blur transition hover:bg-zinc-800 sm:flex"
        >
          Import existing resume
        </button>
      )}

      <footer className="border-t border-white/10 py-6 text-center text-xs text-zinc-500">
        ATSReady — built for STEM/international job seekers. Not affiliated with any ATS vendor.
      </footer>
    </div>
  )
}
