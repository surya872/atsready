// Minimal local dev server that runs the same handler functions from /api
// (Vercel serverless function format) so AI features work with `npm run dev`.
// Not used in production on Vercel — there, /api/*.js is deployed automatically.
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import generateSummary from '../api/generate-summary.js'
import suggestSkills from '../api/suggest-skills.js'
import parseResume from '../api/parse-resume.js'

const app = express()
app.use(cors())
app.use(express.json({ limit: '10mb' }))

function wrap(handler) {
  return (req, res) => handler(req, res)
}

app.post('/api/generate-summary', wrap(generateSummary))
app.post('/api/suggest-skills', wrap(suggestSkills))
app.post('/api/parse-resume', wrap(parseResume))

const PORT = process.env.PORT || 8787
app.listen(PORT, () => {
  console.log(`AI dev API server running at http://localhost:${PORT}`)
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log('No ANTHROPIC_API_KEY set — AI endpoints will use offline fallback templates.')
  }
})
