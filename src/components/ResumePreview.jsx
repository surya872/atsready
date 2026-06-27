function fmt(start, end, current) {
  if (!start && !end) return ''
  return `${start || ''}${start && (end || current) ? ' – ' : ''}${current ? 'Present' : end || ''}`
}

// Single source of truth for on-screen preview and PDF export.
// All styles are inline so html2canvas captures them reliably.
export default function ResumePreview({ resume }) {
  const { personalInfo: p = {}, summary, experience = [], education = [], skills = [], projects = [] } = resume
  const contacts = [p.email, p.phone, p.location, p.linkedin, p.website].filter(Boolean)

  const s = {
    page: {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '10.5pt',
      lineHeight: '1.4',
      color: '#1a1a1a',
      background: '#fff',
      padding: '0.55in 0.65in',
      maxWidth: '8.5in',
      margin: '0 auto',
      boxSizing: 'border-box',
    },
    name: {
      fontSize: '22pt',
      fontWeight: '700',
      letterSpacing: '0.04em',
      color: '#0f172a',
      margin: '0 0 3px',
      lineHeight: '1.1',
    },
    title: {
      fontSize: '10pt',
      color: '#475569',
      fontStyle: 'italic',
      margin: '0 0 6px',
    },
    contactRow: {
      fontSize: '9pt',
      color: '#475569',
      margin: '0',
      letterSpacing: '0.01em',
    },
    divider: {
      border: 'none',
      borderTop: '2px solid #1e3a5f',
      margin: '10px 0 0',
    },
    sectionWrap: { marginTop: '13px' },
    sectionHead: {
      fontSize: '9pt',
      fontWeight: '700',
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: '#1e3a5f',
      borderBottom: '1.5px solid #1e3a5f',
      paddingBottom: '2px',
      marginBottom: '7px',
    },
    entryTitle: {
      fontSize: '10.5pt',
      fontWeight: '700',
      color: '#0f172a',
      margin: '0',
    },
    entryMeta: {
      fontSize: '9pt',
      color: '#64748b',
      whiteSpace: 'nowrap',
      flexShrink: '0',
    },
    entrySubtitle: {
      fontSize: '9.5pt',
      color: '#475569',
      fontWeight: '400',
      margin: '0',
    },
    bullet: {
      fontSize: '10pt',
      color: '#334155',
      lineHeight: '1.45',
      margin: '2px 0',
    },
    skillsText: {
      fontSize: '10pt',
      color: '#334155',
      lineHeight: '1.6',
      margin: '0',
    },
  }

  return (
    <div style={s.page}>
      {/* ── Header ─────────────────────────────────────────────── */}
      <div>
        <h1 style={s.name}>{p.fullName || 'Your Name'}</h1>
        {p.title && <p style={s.title}>{p.title}</p>}
        {contacts.length > 0 && (
          <p style={s.contactRow}>{contacts.join('  ·  ')}</p>
        )}
        <hr style={s.divider} />
      </div>

      {/* ── Summary ────────────────────────────────────────────── */}
      {summary && (
        <div style={s.sectionWrap}>
          <p style={s.sectionHead}>Summary</p>
          <p style={{ ...s.bullet, margin: 0 }}>{summary}</p>
        </div>
      )}

      {/* ── Experience ─────────────────────────────────────────── */}
      {experience.length > 0 && (
        <div style={s.sectionWrap}>
          <p style={s.sectionHead}>Experience</p>
          <div>
            {experience.map((exp, i) => (
              <div key={exp.id} style={{ marginBottom: i < experience.length - 1 ? '10px' : 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                  <p style={s.entryTitle}>
                    {exp.role || 'Role'}
                    {exp.company && (
                      <span style={{ fontWeight: '400', color: '#475569' }}> · {exp.company}</span>
                    )}
                  </p>
                  <span style={s.entryMeta}>{fmt(exp.startDate, exp.endDate, exp.current)}</span>
                </div>
                {exp.location && (
                  <p style={{ ...s.entrySubtitle, margin: '1px 0 0' }}>{exp.location}</p>
                )}
                {exp.bullets?.filter(Boolean).length > 0 && (
                  <ul style={{ margin: '4px 0 0', paddingLeft: '15px' }}>
                    {exp.bullets.filter(Boolean).map((b, j) => (
                      <li key={j} style={s.bullet}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Education ──────────────────────────────────────────── */}
      {education.length > 0 && (
        <div style={s.sectionWrap}>
          <p style={s.sectionHead}>Education</p>
          <div>
            {education.map((ed, i) => (
              <div key={ed.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px', marginBottom: i < education.length - 1 ? '6px' : 0 }}>
                <p style={{ ...s.entryTitle, fontWeight: '400' }}>
                  <span style={{ fontWeight: '700' }}>
                    {ed.degree}{ed.field ? `, ${ed.field}` : ''}
                  </span>
                  {ed.school && <span style={{ color: '#475569' }}> · {ed.school}</span>}
                  {(ed.location || ed.gpa) && (
                    <span style={{ color: '#64748b' }}>
                      {ed.location ? `, ${ed.location}` : ''}
                      {ed.gpa ? ` · GPA ${ed.gpa}` : ''}
                    </span>
                  )}
                </p>
                <span style={s.entryMeta}>{fmt(ed.startDate, ed.endDate, false) || ed.endDate || ''}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Skills ─────────────────────────────────────────────── */}
      {skills.length > 0 && (
        <div style={s.sectionWrap}>
          <p style={s.sectionHead}>Skills</p>
          <p style={s.skillsText}>{skills.join('  ·  ')}</p>
        </div>
      )}

      {/* ── Projects ───────────────────────────────────────────── */}
      {projects.length > 0 && (
        <div style={s.sectionWrap}>
          <p style={s.sectionHead}>Projects</p>
          <div>
            {projects.map((proj, i) => (
              <div key={proj.id} style={{ marginBottom: i < projects.length - 1 ? '8px' : 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                  <p style={s.entryTitle}>
                    {proj.name}
                    {proj.tech && <span style={{ fontWeight: '400', color: '#475569' }}> — {proj.tech}</span>}
                  </p>
                  {proj.link && <span style={{ ...s.entryMeta, color: '#2563eb' }}>{proj.link}</span>}
                </div>
                {proj.description && (
                  <p style={{ ...s.bullet, margin: '2px 0 0' }}>{proj.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
