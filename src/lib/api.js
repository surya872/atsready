// Thin client for the two AI-backed endpoints. If the request fails entirely
// (e.g. running the static frontend without the dev API server, or a network
// error), callers should catch and use src/shared/fallbacks.js directly.

async function post(path, body) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    if (res.status === 413) throw new Error('File is too large — please upload a file under 7 MB, or paste the resume text instead.')
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || `Request to ${path} failed (${res.status})`)
  }
  return res.json()
}

export function generateSummary({ fullName, targetRole, yearsExperience, topSkills }) {
  return post('/api/generate-summary', { fullName, targetRole, yearsExperience, topSkills })
}

export function suggestSkills({ jobTitle, jobDescription, currentSkills }) {
  return post('/api/suggest-skills', { jobTitle, jobDescription, currentSkills })
}

export function parseResume({ filename, fileBase64, resumeText }) {
  return post('/api/parse-resume', { filename, fileBase64, resumeText })
}
