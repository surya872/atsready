// Deterministic, rule-based ATS scoring engine. No AI calls — this needs to be
// instant and consistent every time the user types, so it's pure JS rules
// modeled on widely-documented ATS parsing behavior (single-column text,
// standard headings, quantified bullets, complete contact info, etc).

const QUANTIFIER_RE = /(\d|%|\$)/
const ACTION_VERB_START_RE = /^(led|built|developed|designed|implemented|managed|created|launched|drove|increased|reduced|improved|streamlined|automated|architected|optimized|delivered|owned|mentored|coordinated|analyzed|negotiated|spearheaded|migrated|deployed|engineered|resolved|forecasted|collaborated|scaled)\b/i

function wordCount(str = '') {
  return str.trim().split(/\s+/).filter(Boolean).length
}

function pushCheck(checks, { id, label, status, message, points, maxPoints }) {
  checks.push({ id, label, status, message, points, maxPoints })
}

export function computeAtsScore(resume) {
  const checks = []
  let total = 0
  const { personalInfo = {}, summary = '', experience = [], education = [], skills = [], projects = [] } = resume

  // --- Contact info: 10 pts ---
  {
    let pts = 0
    const missing = []
    if (personalInfo.email) pts += 5
    else missing.push('email')
    if (personalInfo.phone) pts += 3
    else missing.push('phone')
    if (personalInfo.location) pts += 2
    else missing.push('location')
    pushCheck(checks, {
      id: 'contact',
      label: 'Contact information',
      status: pts === 10 ? 'pass' : pts > 0 ? 'warn' : 'fail',
      message: missing.length ? `Add your ${missing.join(', ')} so recruiters and ATS contact fields can find you.` : 'Email, phone, and location are all present.',
      points: pts,
      maxPoints: 10,
    })
    total += pts
  }

  // --- Summary: 15 pts ---
  {
    let pts = 0
    const wc = wordCount(summary)
    const messages = []
    if (wc >= 15 && wc <= 100) pts += 10
    else if (wc > 0) {
      pts += 4
      messages.push(wc < 15 ? 'too short — aim for 15-60 words' : 'a bit long — keep it under 100 words')
    } else {
      messages.push('missing — add a 2-3 sentence professional summary')
    }
    if (QUANTIFIER_RE.test(summary) || ACTION_VERB_START_RE.test(summary.trim())) pts += 5
    else if (wc > 0) messages.push('add a strong action verb or a quantified result')
    pushCheck(checks, {
      id: 'summary',
      label: 'Professional summary',
      status: pts >= 13 ? 'pass' : pts > 0 ? 'warn' : 'fail',
      message: messages.length ? messages.join('; ') : 'Clear, concise, and keyword-rich.',
      points: pts,
      maxPoints: 15,
    })
    total += pts
  }

  // --- Experience: 25 pts ---
  {
    let pts = 0
    const messages = []
    const hasEntry = experience.length > 0
    if (hasEntry) pts += 10
    else messages.push('add at least one work experience entry')

    const allBullets = experience.flatMap((e) => e.bullets || []).filter((b) => b.trim())
    if (allBullets.length >= experience.length && allBullets.length > 0) pts += 5
    else if (hasEntry) messages.push('add bullet points describing your impact in each role')

    const quantified = allBullets.filter((b) => QUANTIFIER_RE.test(b))
    if (allBullets.length > 0 && quantified.length / allBullets.length >= 0.4) pts += 5
    else if (allBullets.length > 0) messages.push('quantify more bullets with numbers, %, or $ impact')

    const strongStarts = allBullets.filter((b) => ACTION_VERB_START_RE.test(b.trim()))
    if (allBullets.length > 0 && strongStarts.length / allBullets.length >= 0.5) pts += 5
    else if (allBullets.length > 0) messages.push('start more bullets with a strong action verb (Led, Built, Drove...)')

    pushCheck(checks, {
      id: 'experience',
      label: 'Work experience',
      status: pts >= 20 ? 'pass' : pts > 0 ? 'warn' : 'fail',
      message: messages.length ? messages.join('; ') : 'Strong, quantified, action-driven bullets.',
      points: pts,
      maxPoints: 25,
    })
    total += pts
  }

  // --- Education: 10 pts ---
  {
    const hasEntry = education.some((e) => e.school && e.degree)
    const pts = hasEntry ? 10 : education.length > 0 ? 5 : 0
    pushCheck(checks, {
      id: 'education',
      label: 'Education',
      status: pts === 10 ? 'pass' : pts > 0 ? 'warn' : 'fail',
      message: hasEntry ? 'Degree and institution are listed.' : 'Add at least one degree with school name.',
      points: pts,
      maxPoints: 10,
    })
    total += pts
  }

  // --- Skills: 15 pts ---
  {
    let pts = 0
    const messages = []
    if (skills.length >= 8) pts += 15
    else if (skills.length >= 5) {
      pts += 10
      messages.push('add a few more skills — aim for 8-15 relevant keywords')
    } else if (skills.length > 0) {
      pts += 5
      messages.push('too few skills listed — aim for 8-15 relevant keywords')
    } else {
      messages.push('add a Skills section — ATS systems scan this heavily')
    }
    pushCheck(checks, {
      id: 'skills',
      label: 'Skills',
      status: pts >= 15 ? 'pass' : pts > 0 ? 'warn' : 'fail',
      message: messages.length ? messages.join('; ') : `${skills.length} relevant skills listed.`,
      points: pts,
      maxPoints: 15,
    })
    total += pts
  }

  // --- Projects: 10 pts (bonus-weighted but counted) ---
  {
    const hasEntry = projects.some((p) => p.name && p.description)
    const pts = hasEntry ? 10 : projects.length > 0 ? 5 : 0
    pushCheck(checks, {
      id: 'projects',
      label: 'Projects',
      status: pts === 10 ? 'pass' : pts > 0 ? 'warn' : 'fail',
      message: hasEntry ? 'At least one project with a clear description.' : 'Optional, but a project with a description strengthens technical resumes.',
      points: pts,
      maxPoints: 10,
    })
    total += pts
  }

  // --- Formatting / ATS-safety: 15 pts ---
  {
    let pts = 15
    const messages = []
    const totalWords =
      wordCount(summary) +
      experience.flatMap((e) => e.bullets || []).reduce((acc, b) => acc + wordCount(b), 0) +
      projects.reduce((acc, p) => acc + wordCount(p.description || ''), 0)
    if (totalWords < 120) {
      pts -= 7
      messages.push('resume content is thin — most one-pagers run 400-800 words')
    } else if (totalWords > 1000) {
      pts -= 5
      messages.push('resume content is long — consider trimming to fit one page')
    }
    if (!personalInfo.fullName) {
      pts -= 5
      messages.push('add your full name')
    }
    pushCheck(checks, {
      id: 'formatting',
      label: 'ATS-safe formatting',
      status: pts >= 13 ? 'pass' : pts > 5 ? 'warn' : 'fail',
      message: messages.length ? messages.join('; ') : 'Single-column, standard section headings, plain text — ATS parsers will read this cleanly.',
      points: Math.max(pts, 0),
      maxPoints: 15,
    })
    total += Math.max(pts, 0)
  }

  // Page estimate (informational, doesn't affect score)
  const contentWords =
    wordCount(summary) +
    experience.flatMap((e) => e.bullets || []).reduce((acc, b) => acc + wordCount(b), 0) +
    projects.reduce((acc, p) => acc + wordCount(p.description || ''), 0) +
    skills.length * 2
  const pageEstimate = contentWords < 450 ? 'fits' : contentWords < 720 ? 'borderline' : 'overflow'

  return {
    score: Math.round(Math.max(0, Math.min(100, total))),
    maxScore: 100,
    checks,
    pageEstimate,
    contentWords,
  }
}
