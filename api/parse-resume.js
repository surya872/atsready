import { callClaude } from './_anthropic.js'
import { buildFallbackResumeParse } from '../src/shared/fallbacks.js'

const RESUME_JSON_SHAPE = `{
  "personalInfo": { "fullName": "", "title": "", "email": "", "phone": "", "location": "", "linkedin": "", "website": "" },
  "summary": "",
  "experience": [ { "role": "", "company": "", "location": "", "startDate": "", "endDate": "", "current": false, "bullets": [""] } ],
  "education": [ { "school": "", "degree": "", "field": "", "location": "", "startDate": "", "endDate": "", "gpa": "" } ],
  "skills": [""],
  "projects": [ { "name": "", "tech": "", "link": "", "description": "" } ]
}`

// pdf-parse sometimes omits spaces between words (glyph-level extraction issue).
// This heuristic inserts spaces at lowercase→uppercase transitions and replaces
// pipe characters (used as field separators in some resume templates) with newlines.
function fixPdfText(text) {
  return text
    .replace(/\|/g, '\n')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]{2,})([A-Z][a-z])/g, '$1 $2')
}

async function extractText({ filename = '', fileBase64, resumeText }) {
  if (resumeText) return resumeText

  if (!fileBase64) throw new Error('No file or text provided')
  const buffer = Buffer.from(fileBase64, 'base64')
  const ext = filename.split('.').pop()?.toLowerCase()

  if (ext === 'pdf') {
    const pdfParse = (await import('pdf-parse')).default
    const data = await pdfParse(buffer)
    return fixPdfText(data.text || '')
  }
  if (ext === 'docx') {
    const mammoth = (await import('mammoth')).default
    const { value } = await mammoth.extractRawText({ buffer })
    return value || ''
  }
  if (ext === 'txt' || ext === 'md') {
    return buffer.toString('utf-8')
  }
  throw new Error(`Unsupported file type ".${ext}". Please upload a .pdf, .docx, or .txt file.`)
}

function tryParseJsonObject(text) {
  if (!text) return null
  try {
    const parsed = JSON.parse(text)
    if (parsed && typeof parsed === 'object') return parsed
  } catch {
    // fall through to regex extraction below
  }
  const match = text.match(/\{[\s\S]*\}/)
  if (match) {
    try {
      return JSON.parse(match[0])
    } catch {
      return null
    }
  }
  return null
}

function withIds(resume) {
  const id = () => Math.random().toString(36).slice(2, 10)
  return {
    personalInfo: { ...resume.personalInfo },
    summary: resume.summary || '',
    experience: (resume.experience || []).map((e) => ({ id: id(), bullets: [''], ...e })),
    education: (resume.education || []).map((e) => ({ id: id(), ...e })),
    skills: resume.skills || [],
    projects: (resume.projects || []).map((p) => ({ id: id(), ...p })),
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  try {
    const { filename, fileBase64, resumeText } = req.body || {}

    let text = ''
    try {
      text = await extractText({ filename, fileBase64, resumeText })
    } catch (err) {
      return res.status(400).json({ error: err.message })
    }

    if (!text || text.trim().length < 30) {
      return res.status(400).json({
        error:
          "Couldn't find readable text in that file. It may be a scanned image with no text layer — try pasting the resume text instead.",
      })
    }

    const system =
      'You extract structured resume data from raw resume text into STRICT JSON. ' +
      `Respond with ONLY a JSON object matching this exact shape (no markdown, no prose):\n${RESUME_JSON_SHAPE}\n` +
      'Rules: use empty strings/arrays for anything not found, keep bullets as an array of short ' +
      'achievement strings (split run-on bullet text into separate items), "current" is true only if ' +
      'the role end date reads "Present"/"Current", dates can stay in whatever format the source used.'
    const prompt = `Resume text:\n"""\n${text.slice(0, 12000)}\n"""\n\nReturn the JSON object now.`

    let parsed = null
    let usedAI = false
    try {
      const aiText = await callClaude({ system, prompt, maxTokens: 1800 })
      parsed = tryParseJsonObject(aiText)
      usedAI = !!parsed
    } catch (err) {
      console.error('Claude call failed, using fallback parser:', err.message)
    }

    if (!parsed) {
      parsed = buildFallbackResumeParse(text)
    }

    return res.status(200).json({ resume: withIds(parsed), source: usedAI ? 'ai' : 'fallback' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Failed to parse resume' })
  }
}
