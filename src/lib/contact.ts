export const CONTACT_INTENTS = ['hi', 'project', 'job'] as const
export type ContactIntent = (typeof CONTACT_INTENTS)[number]

export const PROJECT_TYPES = [
  'Website',
  'Web app',
  'Mobile app',
  'API / Backend',
  'Consulting',
  'Other',
] as const

export const PROJECT_BUDGETS = [
  '< $500',
  '$500 – $2k',
  '$2k – $5k',
  '$5k+',
  'Not sure yet',
] as const

export const PROJECT_TIMELINES = [
  'ASAP',
  '2–4 weeks',
  '1–3 months',
  '3+ months',
  'Flexible',
] as const

export const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Other'] as const

export const intentLabels: Record<ContactIntent, string> = {
  hi: 'Say hi',
  project: 'Project inquiry',
  job: 'Job opportunity',
}

export const intentDescriptions: Record<ContactIntent, string> = {
  hi: 'A quick message, question, or hello.',
  project: 'Tell me what you want to build and I’ll get back with next steps.',
  job: 'Share the role/team details and how I can help.',
}

export type ContactPayload = {
  intent: ContactIntent
  name: string
  email: string
  subject?: string
  message: string
  projectType?: string
  budget?: string
  timeline?: string
  companyName?: string
  website?: string
  jobType?: string
}

export function isOneOf<T extends readonly string[]>(value: unknown, options: T): value is T[number] {
  return typeof value === 'string' && (options as readonly string[]).includes(value)
}
