import { callClaude } from './_anthropic.js'
import { buildFallbackSkillSuggestions } from '../src/shared/fallbacks.js'

function tryParseJsonArray(text) {
  if (!text) return null
  try {
    const parsed = JSON.parse(text)
    if (Array.isArray(parsed)) return parsed
  } catch {
    // fall through to regex extraction below
  }
  const match = text.match(/\[[\s\S]*\]/)
  if (match) {
    try {
      const parsed = JSON.parse(match[0])
      if (Array.isArray(parsed)) return parsed
    } catch {
      return null
    }
  }
  return null
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  try {
    const { jobTitle, jobDescription = '', currentSkills = [] } = req.body || {}
    if (!jobTitle && !jobDescription) {
      return res.status(400).json({ error: 'jobTitle or jobDescription is required' })
    }

    const system =
      'You suggest ATS-relevant resume skill keywords. Respond with ONLY a JSON array ' +
      '(no markdown, no prose) of 8-12 objects shaped like {"skill": "...", "reason": "..."}. ' +
      'Reasons must be under 15 words. Do not repeat any skill the candidate already lists.'
    const prompt =
      `Job title: ${jobTitle || 'not specified'}\n` +
      `Job description (optional): ${jobDescription.slice(0, 1500) || 'not provided'}\n` +
      `Skills already on the resume: ${currentSkills.join(', ') || 'none'}\n\n` +
      'Return the JSON array now.'

    let suggestions = null
    try {
      const aiText = await callClaude({ system, prompt, maxTokens: 500 })
      suggestions = tryParseJsonArray(aiText)
    } catch (err) {
      console.error('Claude call failed, using fallback:', err.message)
    }

    if (!suggestions || suggestions.length === 0) {
      suggestions = buildFallbackSkillSuggestions({ jobTitle, jobDescription, currentSkills })
      return res.status(200).json({ suggestions, source: 'fallback' })
    }

    return res.status(200).json({ suggestions, source: 'ai' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Failed to suggest skills' })
  }
}
