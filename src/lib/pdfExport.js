import { pdf } from '@react-pdf/renderer'
import { createElement } from 'react'
import ResumePDF from './ResumePDF.jsx'

export async function exportResumeToPdf({ resume, filename = 'resume.pdf', fitToOnePage = false } = {}) {
  if (!resume) throw new Error('No resume data provided.')

  const doc = createElement(ResumePDF, { resume, fitToOnePage })
  const blob = await pdf(doc).toBlob()

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}
