import { useRef, useState } from 'react'
import { UploadCloud, X, Loader2, FileText, ClipboardPaste } from 'lucide-react'
import { parseResume } from '../lib/api.js'
import { buildFallbackResumeParse } from '../shared/fallbacks.js'

const ACCEPTED = '.pdf,.docx,.txt,.md'

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '')
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function ImportResumeModal({ open, onClose, onImported }) {
  const [mode, setMode] = useState('file') // 'file' | 'paste'
  const [pastedText, setPastedText] = useState('')
  const [fileName, setFileName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  if (!open) return null

  function reset() {
    setMode('file')
    setPastedText('')
    setFileName('')
    setError('')
  }

  function handleClose() {
    reset()
    onClose()
  }

  async function handleFile(file) {
    if (!file) return
    const MAX_BYTES = 7 * 1024 * 1024 // 7 MB — base64 inflates ~33%, keeping payload under 10 MB
    if (file.size > MAX_BYTES) {
      setError(`That file is ${(file.size / 1024 / 1024).toFixed(1)} MB — please upload a file under 7 MB, or paste the resume text instead.`)
      return
    }
    setFileName(file.name)
    setLoading(true)
    setError('')
    try {
      const fileBase64 = await fileToBase64(file)
      const { resume } = await parseResume({ filename: file.name, fileBase64 })
      onImported(resume)
      reset()
    } catch (err) {
      setError(err.message || 'Could not read that file. Try pasting the resume text instead.')
    } finally {
      setLoading(false)
    }
  }

  async function handlePasteSubmit() {
    if (!pastedText.trim()) return
    setLoading(true)
    setError('')
    try {
      const { resume } = await parseResume({ resumeText: pastedText })
      onImported(resume)
      reset()
    } catch (err) {
      // Last-resort client-side fallback if even the endpoint is unreachable.
      try {
        onImported(buildFallbackResumeParse(pastedText))
        reset()
      } catch {
        setError(err.message || 'Could not parse that text.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="glass-panel relative w-full max-w-lg rounded-2xl bg-zinc-950/90 p-6 shadow-glow-lg">
        <button onClick={handleClose} className="absolute right-4 top-4 text-zinc-500 hover:text-zinc-300">
          <X size={18} />
        </button>

        <h3 className="text-lg font-semibold text-white">Import your existing resume</h3>
        <p className="mt-1 text-sm text-zinc-400">
          Upload a PDF, Word doc, or plain text file and we'll fill in the builder for you. Review and edit before downloading.
        </p>

        <div className="mt-4 flex gap-2 rounded-lg border border-white/10 bg-white/[0.02] p-1">
          <button
            onClick={() => setMode('file')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-sm font-medium transition ${
              mode === 'file' ? 'bg-gradient-to-r from-brand-500 to-fuchsia-500 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <UploadCloud size={14} /> Upload file
          </button>
          <button
            onClick={() => setMode('paste')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-sm font-medium transition ${
              mode === 'paste' ? 'bg-gradient-to-r from-brand-500 to-fuchsia-500 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <ClipboardPaste size={14} /> Paste text
          </button>
        </div>

        {mode === 'file' ? (
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              handleFile(e.dataTransfer.files?.[0])
            }}
            className="mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-10 text-center transition hover:border-brand-400/50 hover:bg-white/[0.04]"
          >
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED}
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            {loading ? (
              <>
                <Loader2 size={28} className="animate-spin text-brand-300" />
                <p className="text-sm text-zinc-300">Reading {fileName}…</p>
              </>
            ) : (
              <>
                <FileText size={28} className="text-brand-300" />
                <p className="text-sm font-medium text-zinc-200">Click to browse or drag a file here</p>
                <p className="text-xs text-zinc-500">PDF, DOCX, or TXT — max 7MB</p>
              </>
            )}
          </div>
        ) : (
          <div className="mt-4">
            <textarea
              className="input-dark resize-none"
              rows={8}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Paste the full text of your resume here…"
            />
            <button onClick={handlePasteSubmit} disabled={loading || !pastedText.trim()} className="btn-primary mt-3 w-full">
              {loading ? 'Parsing…' : 'Import this text'}
            </button>
          </div>
        )}

        {error && <p className="mt-3 text-sm text-amber-400">{error}</p>}
        <p className="mt-4 text-center text-[11px] text-zinc-600">
          We never store your file — it's parsed in-memory and discarded after extraction.
        </p>
      </div>
    </div>
  )
}
