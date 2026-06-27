export const createId = () => Math.random().toString(36).slice(2, 10)

export const initialResume = {
  personalInfo: {
    fullName: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    website: '',
  },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  projects: [],
}

export const emptyExperience = () => ({
  id: createId(),
  company: '',
  role: '',
  location: '',
  startDate: '',
  endDate: '',
  current: false,
  bullets: [''],
})

export const emptyEducation = () => ({
  id: createId(),
  school: '',
  degree: '',
  field: '',
  location: '',
  startDate: '',
  endDate: '',
  gpa: '',
})

export const emptyProject = () => ({
  id: createId(),
  name: '',
  link: '',
  tech: '',
  description: '',
})
