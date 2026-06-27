// Curated keyword data used for (1) the offline "Suggest Skills" fallback,
// (2) the Job Match keyword analyzer, and (3) general ATS guidance.
// This is intentionally a plain data file (no DOM/Node APIs) so it can be
// imported from both the browser bundle and the serverless /api functions.

export const ACTION_VERBS = [
  'Led', 'Built', 'Designed', 'Developed', 'Implemented', 'Architected',
  'Optimized', 'Automated', 'Launched', 'Reduced', 'Increased', 'Improved',
  'Streamlined', 'Spearheaded', 'Migrated', 'Deployed', 'Engineered',
  'Delivered', 'Mentored', 'Collaborated', 'Owned', 'Drove', 'Scaled',
  'Resolved', 'Negotiated', 'Analyzed', 'Forecasted', 'Coordinated',
]

export const ROLE_SKILLS = {
  'software engineer': [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'React', 'Node.js',
    'REST APIs', 'Git', 'SQL', 'AWS', 'Docker', 'Kubernetes', 'CI/CD',
    'Microservices', 'Unit Testing', 'Agile/Scrum', 'System Design',
    'GraphQL', 'Object-Oriented Design', 'Data Structures & Algorithms',
  ],
  'frontend developer': [
    'JavaScript', 'TypeScript', 'React', 'Vue.js', 'HTML5', 'CSS3',
    'Tailwind CSS', 'Webpack', 'Vite', 'Responsive Design', 'Accessibility (WCAG)',
    'Redux', 'REST APIs', 'Jest', 'Cypress', 'Performance Optimization', 'Figma',
  ],
  'backend developer': [
    'Node.js', 'Python', 'Java', 'Go', 'SQL', 'PostgreSQL', 'MongoDB',
    'Redis', 'REST APIs', 'GraphQL', 'Microservices', 'Docker', 'Kubernetes',
    'AWS', 'Message Queues (Kafka/RabbitMQ)', 'System Design', 'CI/CD',
  ],
  'data scientist': [
    'Python', 'R', 'SQL', 'Machine Learning', 'Deep Learning', 'Pandas',
    'NumPy', 'Scikit-learn', 'TensorFlow', 'PyTorch', 'Statistical Modeling',
    'A/B Testing', 'Data Visualization', 'NLP', 'Feature Engineering', 'Spark',
  ],
  'data analyst': [
    'SQL', 'Excel', 'Python', 'Tableau', 'Power BI', 'Data Visualization',
    'Statistical Analysis', 'A/B Testing', 'ETL', 'Data Cleaning',
    'Dashboarding', 'Google Analytics', 'Looker',
  ],
  'machine learning engineer': [
    'Python', 'TensorFlow', 'PyTorch', 'Machine Learning', 'Deep Learning',
    'MLOps', 'Model Deployment', 'Docker', 'Kubernetes', 'Feature Engineering',
    'Data Pipelines', 'Spark', 'AWS SageMaker', 'CI/CD',
  ],
  'devops engineer': [
    'AWS', 'Azure', 'GCP', 'Terraform', 'Docker', 'Kubernetes', 'CI/CD',
    'Jenkins', 'Ansible', 'Linux', 'Bash Scripting', 'Monitoring (Prometheus/Grafana)',
    'Infrastructure as Code', 'Networking', 'Site Reliability',
  ],
  'product manager': [
    'Product Strategy', 'Roadmapping', 'User Research', 'A/B Testing',
    'Agile/Scrum', 'Stakeholder Management', 'SQL', 'Data-Driven Decision Making',
    'Wireframing', 'Go-To-Market Strategy', 'Jira', 'KPIs/OKRs',
  ],
  'project manager': [
    'Project Planning', 'Agile/Scrum', 'Risk Management', 'Stakeholder Management',
    'Budgeting', 'Jira', 'Gantt Charts', 'Resource Allocation', 'PMP',
    'Cross-Functional Leadership', 'Vendor Management',
  ],
  'business analyst': [
    'Requirements Gathering', 'SQL', 'Data Analysis', 'Process Mapping',
    'Stakeholder Management', 'Excel', 'Tableau', 'Power BI', 'Agile/Scrum',
    'Business Process Improvement', 'Documentation',
  ],
  marketing: [
    'SEO', 'SEM', 'Google Analytics', 'Content Strategy', 'Email Marketing',
    'Social Media Marketing', 'A/B Testing', 'Campaign Management',
    'Marketing Automation (HubSpot)', 'Brand Strategy', 'Copywriting',
  ],
  'ux/ui designer': [
    'Figma', 'User Research', 'Wireframing', 'Prototyping', 'Usability Testing',
    'Design Systems', 'Interaction Design', 'Accessibility (WCAG)', 'Sketch',
    'Adobe XD', 'Information Architecture',
  ],
  default: [
    'Communication', 'Problem Solving', 'Project Management', 'Microsoft Excel',
    'Data Analysis', 'Collaboration', 'Time Management', 'Critical Thinking',
    'Presentation Skills', 'Process Improvement',
  ],
}

const STOPWORDS = new Set([
  'the','and','for','with','that','this','from','will','have','has','are',
  'you','your','our','their','they','we','a','an','to','of','in','on','at',
  'as','is','be','or','it','by','etc','including','include','includes',
  'must','should','can','able','years','year','experience','experiences',
  'work','working','job','role','team','teams','company','strong','plus',
  'preferred','required','requirements','responsibilities','about','using',
  'use','within','across','other','related','knowledge','skills','skill',
  'demonstrated','ability','excellent','good','new','also','any','all','need',
  'needs','looking','seek','seeking',
])

// All curated keywords flattened + deduped — used by the Job Match analyzer
// to recognize multi-word technical/role terms inside a pasted job description.
export const MASTER_KEYWORDS = Array.from(
  new Set(Object.values(ROLE_SKILLS).flat()),
)

export function normalizeRoleQuery(query = '') {
  return query.toLowerCase().trim()
}

// Best-effort fuzzy match: find the role-skill bucket whose key best matches
// the free-text job title / job description the user typed.
export function getSkillSuggestions(query = '') {
  const q = normalizeRoleQuery(query)
  if (!q) return ROLE_SKILLS.default

  let best = null
  let bestScore = 0
  for (const key of Object.keys(ROLE_SKILLS)) {
    if (key === 'default') continue
    const words = key.split(/[\s/]+/)
    const score = words.reduce((acc, w) => (q.includes(w) ? acc + 1 : acc), 0)
    if (score > bestScore) {
      bestScore = score
      best = key
    }
  }
  return bestScore > 0 ? ROLE_SKILLS[best] : ROLE_SKILLS.default
}

export function isStopword(word) {
  return STOPWORDS.has(word.toLowerCase())
}

export { STOPWORDS }
