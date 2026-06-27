import { MASTER_KEYWORDS, isStopword } from '../data/skillsDatabase.js'

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Word-boundary match (not plain substring) so short keywords like "R" or
// "Go" don't false-positive match inside unrelated words (e.g. "algorithm").
// Lookaround on alphanumerics (rather than \b) so multi-word/punctuated
// keywords like "Node.js" or "CI/CD" still match correctly at their edges.
function containsKeyword(text, keyword) {
  const pattern = new RegExp(`(?<![a-z0-9])${escapeRegex(keyword.toLowerCase())}(?![a-z0-9])`, 'i')
  return pattern.test(text)
}

function buildResumeText(resume) {
  const { summary = '', experience = [], skills = [], projects = [] } = resume
  const bulletText = experience.flatMap((e) => e.bullets || []).join(' ')
  const projectText = projects.map((p) => `${p.description || ''} ${p.tech || ''}`).join(' ')
  return [summary, bulletText, skills.join(' '), projectText].join(' ').toLowerCase()
}

function extractFrequentTerms(jdText, exclude) {
  const words = jdText
    .toLowerCase()
    .replace(/[^a-z0-9+./#\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !isStopword(w) && !exclude.has(w))

  const freq = new Map()
  for (const w of words) freq.set(w, (freq.get(w) || 0) + 1)

  return Array.from(freq.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([word]) => word)
}

// Fully local/offline — no AI call needed. Matches curated multi-word
// keywords first (precise), then falls back to frequency analysis for
// JD-specific terms (tools, acronyms) not in the curated list.
export function analyzeJobMatch(jdText, resume) {
  const jd = (jdText || '').toLowerCase()
  if (!jd.trim()) return { matched: [], missing: [], coverage: 0, extraTerms: [] }

  const resumeText = buildResumeText(resume)
  const usedCurated = new Set()

  const matched = []
  const missing = []

  for (const keyword of MASTER_KEYWORDS) {
    if (!containsKeyword(jd, keyword)) continue
    usedCurated.add(keyword.toLowerCase())
    if (containsKeyword(resumeText, keyword)) matched.push(keyword)
    else missing.push(keyword)
  }

  const extraTerms = extractFrequentTerms(jd, usedCurated).filter((t) => !resumeText.includes(t))

  const totalConsidered = matched.length + missing.length
  const coverage = totalConsidered > 0 ? Math.round((matched.length / totalConsidered) * 100) : 0

  return { matched, missing, coverage, extraTerms }
}
