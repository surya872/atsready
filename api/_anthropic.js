// Shared helper for calling the Anthropic Messages API from serverless functions.
// Returns null (not throw) when no API key is configured, so callers can
// cleanly fall back to the offline templates in src/shared/fallbacks.js.
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-haiku-4-5-20251001'

export async function callClaude({ system, prompt, maxTokens = 300 }) {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return null

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Anthropic API error ${res.status}: ${text}`)
  }

  const data = await res.json()
  return data?.content?.[0]?.text?.trim() || null
}
