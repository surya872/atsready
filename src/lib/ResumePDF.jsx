import { Document, Page, Text, View, StyleSheet, Link } from '@react-pdf/renderer'

// ─── Palette ───────────────────────────────────────────────────────────────
const NAVY   = '#1e3a5f'
const DARK   = '#0f172a'
const MID    = '#334155'
const MUTED  = '#64748b'
const LINE   = '#cbd5e1'

// ─── Styles ────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    color: MID,
    paddingTop: 36,
    paddingBottom: 36,
    paddingHorizontal: 48,
    lineHeight: 1.4,
  },
  // Header
  name: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: DARK,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  jobTitle: {
    fontSize: 9.5,
    color: MUTED,
    marginBottom: 4,
  },
  contactRow: {
    fontSize: 8.5,
    color: MUTED,
    marginBottom: 2,
  },
  headerLine: {
    borderBottomWidth: 2,
    borderBottomColor: NAVY,
    marginTop: 8,
    marginBottom: 0,
  },
  // Section
  section: {
    marginTop: 11,
  },
  sectionTitle: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    borderBottomWidth: 1,
    borderBottomColor: NAVY,
    paddingBottom: 2,
    marginBottom: 6,
  },
  // Entry
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  entryTitle: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 9.5,
    color: DARK,
    flex: 1,
  },
  entryRight: {
    fontSize: 8.5,
    color: MUTED,
    textAlign: 'right',
  },
  entrySubtitle: {
    fontSize: 8.5,
    color: MUTED,
    marginBottom: 2,
  },
  bullet: {
    flexDirection: 'row',
    marginTop: 1.5,
    paddingLeft: 2,
  },
  bulletDot: {
    fontSize: 9,
    color: NAVY,
    width: 10,
    marginTop: 0.5,
  },
  bulletText: {
    fontSize: 9,
    color: MID,
    flex: 1,
    lineHeight: 1.45,
  },
  entryGap: {
    marginBottom: 8,
  },
  // Skills
  skillsText: {
    fontSize: 9,
    color: MID,
    lineHeight: 1.6,
  },
  // Links
  link: {
    color: '#2563eb',
    fontSize: 8.5,
    textDecoration: 'none',
  },
})

// ─── Helpers ───────────────────────────────────────────────────────────────
function fmt(start, end, current) {
  if (!start && !end) return ''
  return `${start || ''}${(start && (end || current)) ? ' – ' : ''}${current ? 'Present' : (end || '')}`
}

function SectionHead({ children }) {
  return <Text style={S.sectionTitle}>{children}</Text>
}

// ─── Main PDF Document ─────────────────────────────────────────────────────
export default function ResumePDF({ resume, fitToOnePage = false }) {
  const {
    personalInfo: p = {},
    summary,
    experience = [],
    education = [],
    skills = [],
    projects = [],
  } = resume

  const contacts = [p.email, p.phone, p.location, p.linkedin, p.website].filter(Boolean)

  return (
    <Document title={p.fullName || 'Resume'} author={p.fullName}>
      <Page
        size="LETTER"
        style={S.page}
        wrap={!fitToOnePage}
      >
        {/* ── Header ──────────────────────────────────────────── */}
        <View>
          {p.fullName && <Text style={S.name}>{p.fullName}</Text>}
          {p.title   && <Text style={S.jobTitle}>{p.title}</Text>}
          {contacts.length > 0 && (
            <Text style={S.contactRow}>{contacts.join('  ·  ')}</Text>
          )}
          <View style={S.headerLine} />
        </View>

        {/* ── Summary ─────────────────────────────────────────── */}
        {summary ? (
          <View style={S.section}>
            <SectionHead>Summary</SectionHead>
            <Text style={{ fontSize: 9, color: MID, lineHeight: 1.5 }}>{summary}</Text>
          </View>
        ) : null}

        {/* ── Experience ──────────────────────────────────────── */}
        {experience.length > 0 ? (
          <View style={S.section}>
            <SectionHead>Experience</SectionHead>
            {experience.map((exp, i) => (
              <View key={exp.id || i} style={i < experience.length - 1 ? S.entryGap : undefined} wrap={false}>
                <View style={S.row}>
                  <Text style={S.entryTitle}>
                    {exp.role || ''}
                    {exp.company ? <Text style={{ fontFamily: 'Helvetica', color: MUTED }}> · {exp.company}</Text> : null}
                  </Text>
                  <Text style={S.entryRight}>{fmt(exp.startDate, exp.endDate, exp.current)}</Text>
                </View>
                {exp.location ? <Text style={S.entrySubtitle}>{exp.location}</Text> : null}
                {(exp.bullets || []).filter(Boolean).map((b, j) => (
                  <View key={j} style={S.bullet}>
                    <Text style={S.bulletDot}>•</Text>
                    <Text style={S.bulletText}>{b}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        ) : null}

        {/* ── Education ───────────────────────────────────────── */}
        {education.length > 0 ? (
          <View style={S.section}>
            <SectionHead>Education</SectionHead>
            {education.map((ed, i) => (
              <View key={ed.id || i} style={i < education.length - 1 ? { marginBottom: 5 } : undefined} wrap={false}>
                <View style={S.row}>
                  <View style={{ flex: 1 }}>
                    <Text style={S.entryTitle}>
                      {ed.degree || ''}{ed.field ? `, ${ed.field}` : ''}
                      {ed.school ? <Text style={{ fontFamily: 'Helvetica', color: MUTED }}> · {ed.school}</Text> : null}
                    </Text>
                    {(ed.location || ed.gpa) ? (
                      <Text style={S.entrySubtitle}>
                        {ed.location || ''}{ed.gpa ? ` · GPA ${ed.gpa}` : ''}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={S.entryRight}>{fmt(ed.startDate, ed.endDate, false) || ed.endDate || ''}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {/* ── Skills ──────────────────────────────────────────── */}
        {skills.length > 0 ? (
          <View style={S.section}>
            <SectionHead>Skills</SectionHead>
            <Text style={S.skillsText}>{skills.join('  ·  ')}</Text>
          </View>
        ) : null}

        {/* ── Projects ────────────────────────────────────────── */}
        {projects.length > 0 ? (
          <View style={S.section}>
            <SectionHead>Projects</SectionHead>
            {projects.map((proj, i) => (
              <View key={proj.id || i} style={i < projects.length - 1 ? S.entryGap : undefined} wrap={false}>
                <View style={S.row}>
                  <Text style={S.entryTitle}>
                    {proj.name || ''}
                    {proj.tech ? <Text style={{ fontFamily: 'Helvetica', color: MUTED }}> — {proj.tech}</Text> : null}
                  </Text>
                  {proj.link ? <Text style={S.link}>{proj.link}</Text> : null}
                </View>
                {proj.description ? (
                  <Text style={{ fontSize: 9, color: MID, marginTop: 1, lineHeight: 1.4 }}>{proj.description}</Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  )
}
