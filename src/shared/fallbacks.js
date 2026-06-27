// Pure-JS fallback generators used when no ANTHROPIC_API_KEY is configured,
// or when the Anthropic API call fails for any reason. No DOM/Node APIs here
// so this file can be imported from both the browser bundle (src/) and the
// serverless functions in /api.
import { getSkillSuggestions } from '../data/skillsDatabase.js'

export function buildFallbackSummary({ fullName, targetRole, yearsExperience, topSkills = [] }) {
  const role = targetRole?.trim() || 'professional'
  const years = yearsExperience ? `${yearsExperience}+ years of experience` : 'a solid foundation of hands-on experience'
  const skillsPart = topSkills.length ? `, skilled in ${topSkills.slice(0, 5).join(', ')},` : ''
  return `Results-driven ${role} with ${years}${skillsPart} delivering measurable impact. Track record of leading high-impact initiatives and streamlining processes to drive measurable outcomes. Seeking to bring strong technical and problem-solving skills to a ${role} role where impact and growth are valued.`
}

export function buildFallbackSkillSuggestions({ jobTitle, jobDescription = '', currentSkills = [] }) {
  const list = getSkillSuggestions(jobTitle || jobDescription)
  const have = new Set(currentSkills.map((s) => s.toLowerCase().trim()))
  return list
    .filter((skill) => !have.has(skill.toLowerCase()))
    .slice(0, 12)
    .map((skill) => ({
      skill,
      reason: 'Frequently required for this role and commonly scanned for by ATS keyword filters.',
    }))
}

// Heuristic, non-AI extraction used to turn raw resume text (from an
// uploaded PDF/DOCX/TXT) into our structured resume shape when no
// ANTHROPIC_API_KEY is configured, or the AI call fails. This is a
// best-effort parser, not a substitute for the AI extraction path — it
// favors getting *something* useful into each field over precision.
const SECTION_HEADERS = {
  summary: /^(summary|professional summary|objective|profile)\s*:?$/i,
  experience: /^(experience|work experience|employment( history)?|professional experience)\s*:?$/i,
  education: /^(education|academic background)\s*:?$/i,
  skills: /^(skills|technical skills|core competencies)\s*:?$/i,
  projects: /^(projects|personal projects|academic projects)\s*:?$/i,
}

function splitIntoSections(lines) {
  const sections = { header: [], summary: [], experience: [], education: [], skills: [], projects: [] }
  let current = 'header'
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) continue
    const matchedKey = Object.keys(SECTION_HEADERS).find((key) => SECTION_HEADERS[key].test(line))
    if (matchedKey) {
      current = matchedKey
      continue
    }
    sections[current].push(line)
  }
  return sections
}

function extractContact(lines) {
  const text = lines.join(' ')
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0] || ''
  // Strip the email out before hunting for a personal website so we don't
  // accidentally match the domain half of someone's email address.
  const textWithoutEmail = email ? text.replace(email, ' ') : text
  const phone = text.match(/(\+?\d{1,2}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/)?.[0] || ''
  const linkedin = text.match(/(linkedin\.com\/[^\s,)]+)/i)?.[0] || ''
  const website = textWithoutEmail.match(/(?<!linkedin\.com\/[^\s]*)\b[a-z0-9-]+\.(dev|com|io|me|portfolio)\b\/?[^\s,)]*/i)?.[0] || ''
  const fullName = lines[0] && !lines[0].includes('@') ? lines[0].replace(/[|,]/g, '').trim() : ''
  const title = lines[1] && lines[1].length < 60 && !lines[1].match(/[\d@]/) ? lines[1].trim() : ''
  const location = text.match(/([A-Z][a-zA-Z.]+,\s?[A-Z]{2}\b)/)?.[0] || ''
  return { fullName, title, email, phone, location, linkedin, website: linkedin.includes(website) ? '' : website }
}

// Splits a section's lines into one block per entry by finding date-range
// lines (e.g. "Jan 2022 - Present", "2016 - 2020") and assuming the 1-2
// lines immediately before each date line are that entry's header
// (role/company or school/degree). Falls back to a single block when no
// date pattern is found, since we can't reliably segment without one.
function chunkByDateBoundaries(lines, headerLines = 2) {
  const dateRe = /(\b[A-Za-z]{3,9}\.?\s\d{4}\b|\b\d{4}\b)\s*[-–—to]+\s*(\b[A-Za-z]{3,9}\.?\s\d{4}\b|\bPresent\b|\bCurrent\b|\b\d{4}\b)/i
  const dateIdx = []
  lines.forEach((line, i) => {
    if (dateRe.test(line)) dateIdx.push(i)
  })
  if (dateIdx.length === 0) return [lines]

  const starts = []
  dateIdx.forEach((i) => {
    const candidate = Math.max(0, i - headerLines)
    const prevStart = starts[starts.length - 1]
    starts.push(prevStart !== undefined && candidate <= prevStart ? prevStart + 1 : candidate)
  })

  return starts.map((start, idx) => {
    const end = idx + 1 < starts.length ? starts[idx + 1] : lines.length
    return lines.slice(start, end)
  })
}

function parseExperienceBlock(lines) {
  const dateRangeRe = /(\b[A-Za-z]{3,9}\.?\s\d{4}\b|\b\d{4}\b)\s*[-–—to]+\s*(\b[A-Za-z]{3,9}\.?\s\d{4}\b|\bPresent\b|\bCurrent\b|\b\d{4}\b)/i

  // Handle single-line pipe-separated format: "Role | Company | Date" or "Role | Company | Location | Date"
  if (lines[0]?.includes('|')) {
    const parts = lines[0].split('|').map((p) => p.trim())
    const datePart = parts.find((p) => dateRangeRe.test(p))
    const nonDate = parts.filter((p) => p !== datePart)
    const dateMatch = datePart?.match(dateRangeRe)
    return {
      id: createIdLocal(),
      role: nonDate[0] || '',
      company: nonDate[1] || '',
      location: nonDate[2] || '',
      startDate: dateMatch?.[1] || '',
      endDate: /present|current/i.test(dateMatch?.[2] || '') ? '' : dateMatch?.[2] || '',
      current: /present|current/i.test(dateMatch?.[2] || ''),
      bullets: lines.slice(1).filter(Boolean).map((b) => b.replace(/^[•\-*]\s*/, '')),
    }
  }

  const dateLineIdx = lines.findIndex((l) => dateRangeRe.test(l))
  const headerLines = dateLineIdx === -1 ? lines.slice(0, 2) : lines.slice(0, dateLineIdx)
  const bulletLines = dateLineIdx === -1 ? lines.slice(2) : lines.slice(dateLineIdx + 1)
  const [first = '', second = '', third = ''] = headerLines
  let company = second
  let location = third
  if (!location) {
    const commaIdx = second.lastIndexOf(',')
    if (commaIdx > 0 && second.length - commaIdx < 20) {
      company = second.slice(0, commaIdx).trim()
      location = second.slice(commaIdx + 1).trim()
    }
  }
  const dateMatch = lines
    .join(' ')
    .match(dateRangeRe)
  return {
    id: createIdLocal(),
    role: first,
    company,
    location,
    startDate: dateMatch?.[1] || '',
    endDate: /present|current/i.test(dateMatch?.[2] || '') ? '' : dateMatch?.[2] || '',
    current: /present|current/i.test(dateMatch?.[2] || ''),
    bullets: bulletLines.filter(Boolean).map((b) => b.replace(/^[•\-*]\s*/, '')),
  }
}

// Heuristics for identifying degree vs school lines:
// - Degree lines tend to contain degree keywords (B.S., Master, Bachelor, Ph.D, etc.)
// - School lines tend to contain "University", "College", "Institute", etc.
function classifyEduLines(lines) {
  const degreeRe = /\b(bachelor|master|b\.?s\.?|m\.?s\.?|ph\.?d|associate|mba|b\.?a\.?|m\.?a\.?|doctor|engineer)\b/i
  const schoolRe = /\b(university|college|institute|school|academy)\b/i
  let school = ''
  let degree = ''
  let field = ''
  for (const line of lines) {
    if (!school && schoolRe.test(line)) { school = line; continue }
    if (!degree && degreeRe.test(line)) { degree = line; continue }
  }
  // fallback: first line is school, second is degree
  if (!school && !degree) { school = lines[0] || ''; degree = lines[1] || '' }
  else if (!school) school = lines.find((l) => l !== degree) || ''
  else if (!degree) degree = lines.find((l) => l !== school) || ''
  return { school, degree, field }
}

function parseEducationBlock(lines) {
  const dateRe = /(\b[A-Za-z]{3,9}\.?\s\d{4}\b|\b\d{4}\b)\s*[-–—to]*\s*(\b[A-Za-z]{3,9}\.?\s\d{4}\b|\bPresent\b|\bCurrent\b|\b\d{4}\b)?/i

  // Handle single-line pipe-separated format: "Degree, Field | School | Date" or "Degree | School | Date"
  if (lines[0]?.includes('|')) {
    const parts = lines[0].split('|').map((p) => p.trim())
    const datePart = parts.find((p) => /\b\d{4}\b/.test(p))
    const nonDate = parts.filter((p) => p !== datePart)
    const { school, degree, field } = classifyEduLines(nonDate)
    const dateMatch = datePart?.match(/(\b[A-Za-z]{3,9}\.?\s\d{4}\b|\b\d{4}\b)\s*[-–—to]*\s*(\b[A-Za-z]{3,9}\.?\s\d{4}\b|\b\d{4}\b)?/)
    const gpaMatch = lines.join(' ').match(/\bGPA[:\s]*([\d.]+)/i)
    return {
      id: createIdLocal(),
      school,
      degree,
      field,
      location: '',
      startDate: dateMatch?.[2] ? dateMatch[1] : '',
      endDate: dateMatch?.[2] || dateMatch?.[1] || '',
      gpa: gpaMatch?.[1] || '',
    }
  }

  const dateLineIdx = lines.findIndex((l) => dateRe.test(l))
  const headerLines = dateLineIdx === -1 ? lines.slice(0, 3) : lines.slice(0, dateLineIdx)
  const rest = dateLineIdx === -1 ? lines.slice(3) : lines.slice(dateLineIdx)
  const { school, degree, field } = classifyEduLines(headerLines)
  const allText = lines.join(' ')
  const dateMatch = allText.match(/(\b[A-Za-z]{3,9}\.?\s\d{4}\b|\b\d{4}\b)\s*[-–—to]+\s*(\b[A-Za-z]{3,9}\.?\s\d{4}\b|\bPresent\b|\bCurrent\b|\b\d{4}\b)/i)
  const singleDate = !dateMatch && allText.match(/(\b[A-Za-z]{3,9}\s\d{4}\b|\b\d{4}\b)/)
  const locationMatch = allText.match(/([A-Z][a-zA-Z .]+,\s?[A-Z]{2}\b)/)
  return {
    id: createIdLocal(),
    school,
    degree,
    field,
    location: locationMatch?.[0] || '',
    startDate: dateMatch?.[1] || '',
    endDate: dateMatch?.[2] || singleDate?.[0] || '',
    gpa: rest.join(' ').match(/\bGPA[:\s]*([\d.]+)/i)?.[1] || '',
  }
}

function createIdLocal() {
  return Math.random().toString(36).slice(2, 10)
}

export function buildFallbackResumeParse(rawText) {
  const lines = rawText.split(/\r?\n/)
  const sections = splitIntoSections(lines)
  const contact = extractContact(sections.header.length ? sections.header : lines.slice(0, 6))

  const experience = chunkByDateBoundaries(sections.experience, 2).map(parseExperienceBlock).filter((e) => e.role || e.company)
  const education = chunkByDateBoundaries(sections.education, 2).map(parseEducationBlock).filter((e) => e.school || e.degree)
  const skills = sections.skills
    .join(',')
    .split(/[,•|]/)
    .map((s) => s.trim())
    .filter((s) => s && s.length < 40)

  const projects = chunkByDateBoundaries(sections.projects, 1).flatMap((block) => {
    if (!block.length) return []
    const name = block[0] || ''
    const desc = block.slice(1).join(' ')
    const techMatch = desc.match(/\b(React|Vue|Angular|Node|Python|Java|Go|Rust|TypeScript|JavaScript|AWS|Docker|Kubernetes|SQL|MongoDB|PostgreSQL|Redis|GraphQL|REST|FastAPI|Django|Flask|Spring|\.NET|C\+\+|Swift|Kotlin|Flutter)\b/gi)
    return [{ id: createIdLocal(), name, tech: techMatch ? [...new Set(techMatch)].join(', ') : '', link: '', description: desc }]
  }).filter((p) => p.name)

  return {
    personalInfo: {
      fullName: contact.fullName,
      title: contact.title,
      email: contact.email,
      phone: contact.phone,
      location: contact.location,
      linkedin: contact.linkedin,
      website: contact.website,
    },
    summary: sections.summary.join(' '),
    experience,
    education,
    skills,
    projects,
  }
}
