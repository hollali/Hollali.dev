import { Resend } from 'resend'
import { NextResponse } from 'next/server'
import { ContactNotificationEmail } from '@/emails/terminal-email'
import { renderEmail } from '@/lib/email'
import { getClientIp, rateLimit } from '@/lib/rate-limit'
import { reportError } from '@/lib/report-error'
import {
  CONTACT_INTENTS,
  JOB_TYPES,
  PROJECT_BUDGETS,
  PROJECT_TIMELINES,
  PROJECT_TYPES,
  isOneOf,
  type ContactIntent,
} from '@/lib/contact'

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5

// Collapse CR/LF so user input cannot inject extra email headers.
function oneLine(value: string) {
  return value.replace(/[\r\n]+/g, ' ').trim()
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254
}

function isValidUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function optionalString(value: unknown, maxLength: number) {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  if (!trimmed) return ''
  return trimmed.length > maxLength ? trimmed.slice(0, maxLength) : trimmed
}

export async function POST(request: Request) {
  const limit = await rateLimit(
    `contact:${getClientIp(request)}`,
    MAX_PER_WINDOW,
    WINDOW_MS
  )
  if (!limit.success) {
    return NextResponse.json({ error: 'Too many messages — try again later.' }, { status: 429 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  // Honeypot: "company" is the hidden bot field (kept for backward compat).
  if ((body as { company?: string }).company) {
    return NextResponse.json({ success: true })
  }

  const { name, email, subject, message } = body
  const intentRaw = typeof body.intent === 'string' ? body.intent : 'hi'
  if (!isOneOf(intentRaw, CONTACT_INTENTS)) {
    return NextResponse.json({ error: 'Invalid contact type' }, { status: 400 })
  }
  const intent: ContactIntent = intentRaw

  if (typeof name !== 'string' || name.trim().length < 2 || name.length > 80) {
    return NextResponse.json({ error: 'Name must be between 2 and 80 characters' }, { status: 400 })
  }
  if (typeof email !== 'string' || !isValidEmail(email)) {
    return NextResponse.json({ error: 'A valid email is required' }, { status: 400 })
  }
  if (typeof message !== 'string' || message.trim().length < 10 || message.length > 5000) {
    return NextResponse.json({ error: 'Message must be between 10 and 5000 characters' }, { status: 400 })
  }
  if (subject && (typeof subject !== 'string' || subject.length > 200)) {
    return NextResponse.json({ error: 'Subject too long' }, { status: 400 })
  }

  const projectType = optionalString(body.projectType, 60)
  const budget = optionalString(body.budget, 60)
  const timeline = optionalString(body.timeline, 60)
  const companyName = optionalString(body.companyName, 120)
  const website = optionalString(body.website, 200)
  const jobType = optionalString(body.jobType, 60)

  if (intent === 'project') {
    if (!isOneOf(projectType, PROJECT_TYPES)) {
      return NextResponse.json({ error: 'Please select a project type' }, { status: 400 })
    }
    if (!isOneOf(budget, PROJECT_BUDGETS)) {
      return NextResponse.json({ error: 'Please select a budget range' }, { status: 400 })
    }
    if (!isOneOf(timeline, PROJECT_TIMELINES)) {
      return NextResponse.json({ error: 'Please select a timeline' }, { status: 400 })
    }
  }

  if (intent === 'job') {
    if (!isOneOf(jobType, JOB_TYPES)) {
      return NextResponse.json({ error: 'Please select a role type' }, { status: 400 })
    }
    if (timeline && !isOneOf(timeline, PROJECT_TIMELINES)) {
      return NextResponse.json({ error: 'Please select a valid timeline' }, { status: 400 })
    }
  }

  if (website && !isValidUrl(website)) {
    return NextResponse.json({ error: 'Please enter a valid website URL (https://...)' }, { status: 400 })
  }

  if (!resend) {
    return NextResponse.json({ success: true, demo: true })
  }

  const clean = {
    intent,
    name: oneLine(name),
    email: email.trim(),
    subject: typeof subject === 'string' ? oneLine(subject) : '',
    message: message.trim(),
    projectType: intent === 'project' ? projectType : '',
    budget: intent === 'project' ? budget : '',
    timeline: intent === 'project' || intent === 'job' ? timeline : '',
    companyName: intent === 'project' || intent === 'job' ? oneLine(companyName) : '',
    website: intent === 'project' ? website : '',
    jobType: intent === 'job' ? jobType : '',
  }

  const safeName = clean.name.replace(/[<>&"]/g, '')
  const subjectLine =
    clean.intent === 'project'
      ? `Project inquiry — ${clean.projectType} — ${safeName}`
      : clean.intent === 'job'
        ? `Job opportunity${clean.jobType ? ` — ${clean.jobType}` : ''} — ${safeName}`
        : clean.subject
          ? `${clean.subject} — ${safeName}`
          : `Portfolio Contact from ${safeName}`

  const textLines = [
    `Intent: ${clean.intent}`,
    `Name: ${clean.name}`,
    `Email: ${clean.email}`,
    clean.subject ? `Subject: ${clean.subject}` : null,
    clean.projectType ? `Project type: ${clean.projectType}` : null,
    clean.budget ? `Budget: ${clean.budget}` : null,
    clean.timeline ? `Timeline: ${clean.timeline}` : null,
    clean.jobType ? `Role type: ${clean.jobType}` : null,
    clean.companyName ? `Company: ${clean.companyName}` : null,
    clean.website ? `Website: ${clean.website}` : null,
    '',
    'Message:',
    clean.message,
  ].filter((line): line is string => line !== null)

  try {
    const { html, text } = await renderEmail(
      ContactNotificationEmail({
        intent: clean.intent,
        name: clean.name,
        email: clean.email,
        subject: clean.subject || undefined,
        message: clean.message,
        projectType: clean.projectType || undefined,
        budget: clean.budget || undefined,
        timeline: clean.timeline || undefined,
        companyName: clean.companyName || undefined,
        website: clean.website || undefined,
        jobType: clean.jobType || undefined,
      })
    )

    const result = await resend.emails.send({
      from: 'Portfolio Contact <contact@hollali.dev>',
      to: process.env.CONTACT_EMAIL || 'dheztinykartel@gmail.com',
      replyTo: clean.email,
      subject: subjectLine,
      html,
      text: text || textLines.join('\n'),
    })

    if (result.error) {
      await reportError(new Error(result.error.message), {
        scope: 'contact-email',
        resendError: result.error,
      })
      return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    await reportError(err, { scope: 'contact-email' })
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }
}
