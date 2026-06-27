import { callClaude } from './_anthropic.js'
import { buildFallbackSummary } from '../src/shared/fallbacks.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  try {
    const { fullName, targetRole, yearsExperience, topSkills = [] } = req.body || {}
    if (!targetRole) return res.status(400).json({ error: 'targetRole is required' })

    const system =
      'You write concise, ATS-optimized resume professional summaries. ' +
      'Rules: exactly 2-3 sentences, third-person implied (no "I" or "me"), ' +
      'naturally include the target role and 3-5 of the given skills as keywords, ' +
      'quantify impact only if experience years are given, no buzzwords like ' +
      '"hardworking" or "team player", plain text only, no markdown.'
    const prompt =
      `Target role: ${targetRole}\n` +
      `Years of experience: ${yearsExperience || 'not specified'}\n` +
      `Key skills: ${topSkills.join(', ') || 'not specified'}\n\n` +
      'Write the professional summary now.'

    let aiText = null
    try {
      aiText = await callClaude({ system, prompt, maxTokens: 220 })
    } catch (err) {
      console.error('Claude call failed, using fallback:', err.message)
    }

    const summary = aiText || buildFallbackSummary({ fullName, targetRole, yearsExperience, topSkills })
    return res.status(200).json({ summary, source: aiText ? 'ai' : 'fallback' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Failed to generate summary' })
  }
}
