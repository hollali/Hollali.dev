import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components'
import type { ReactNode } from 'react'

const accent = '#22c55e'
const muted = '#8b8b8b'

const styles = {
  body: {
    backgroundColor: '#050507',
    margin: 0,
    padding: '32px 12px',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  container: {
    backgroundColor: '#0b0b0f',
    border: '1px solid #1f1f26',
    borderRadius: '12px',
    color: '#e6e6e6',
    margin: '0 auto',
    maxWidth: '560px',
    padding: '32px',
  },
  prompt: { color: accent, fontSize: '13px', margin: '0 0 16px' },
  output: { color: '#e6e6e6', fontSize: '14px', margin: '0 0 16px' },
  heading: { fontSize: '22px', lineHeight: '1.3', margin: '0 0 16px' },
  paragraph: { color: '#c9c9c9', fontSize: '14px', lineHeight: '1.65', margin: '0 0 16px' },
  button: {
    border: `1px solid ${accent}`,
    borderRadius: '8px',
    color: accent,
    display: 'inline-block',
    fontSize: '13px',
    padding: '10px 16px',
    textDecoration: 'none',
  },
  footer: { color: muted, fontSize: '12px', lineHeight: '1.6', margin: '24px 0 0' },
  link: { color: accent },
} as const

export function TerminalEmail({ preview, children }: { preview: string; children: ReactNode }) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>{children}</Container>
      </Body>
    </Html>
  )
}

function Footer({ siteUrl }: { siteUrl: string }) {
  return (
    <>
      <Hr style={{ borderColor: '#1f1f26', margin: '24px 0 0' }} />
      <Text style={styles.footer}>
        # one email per month · unsubscribe anytime ·{' '}
        <Link href={siteUrl} style={styles.link}>
          {siteUrl}
        </Link>
      </Text>
    </>
  )
}

export function WelcomeEmail({ siteUrl }: { siteUrl: string }) {
  return (
    <TerminalEmail preview="You're subscribed to Hollali Kelvin's newsletter">
      <Text style={styles.prompt}>$ ./subscribe --newsletter</Text>
      <Text style={styles.output}>&gt; subscribed — welcome aboard!</Text>
      <Text style={styles.paragraph}>
        Thanks for subscribing to Hollali Kelvin&apos;s newsletter. You&apos;ll get occasional
        updates on projects, blog posts, and tech insights.
      </Text>
      <Footer siteUrl={siteUrl} />
    </TerminalEmail>
  )
}

export function ConfirmEmail({
  email,
  confirmUrl,
  siteUrl,
}: {
  email: string
  confirmUrl: string
  siteUrl: string
}) {
  return (
    <TerminalEmail preview="Confirm your newsletter subscription">
      <Text style={styles.prompt}>$ ./subscribe --newsletter --confirm</Text>
      <Text style={styles.output}>&gt; one more step</Text>
      <Text style={styles.paragraph}>
        Someone (hopefully you) asked to subscribe <strong>{email}</strong> to Hollali Kelvin&apos;s
        newsletter. Confirm below and you&apos;re in.
      </Text>
      <Section style={{ margin: '0 0 20px' }}>
        <Link href={confirmUrl} style={styles.button}>
          [Confirm subscription →]
        </Link>
      </Section>
      <Text style={styles.paragraph}>
        The link expires in 24 hours. If you didn&apos;t request this, just ignore this email.
      </Text>
      <Footer siteUrl={siteUrl} />
    </TerminalEmail>
  )
}

export function BlogEmail({
  title,
  excerpt,
  slug,
  url,
  siteUrl,
}: {
  title: string
  excerpt: string
  slug: string
  url: string
  siteUrl: string
}) {
  return (
    <TerminalEmail preview={excerpt}>
      <Text style={styles.prompt}>$ cat ./blogs/{slug}</Text>
      <Heading style={styles.heading}>{title}</Heading>
      <Text style={styles.paragraph}>{excerpt}</Text>
      <Section style={{ margin: '0 0 24px' }}>
        <Link href={url} style={styles.button}>
          [Read the post →]
        </Link>
      </Section>
      <Text style={styles.footer}>
        # you get this because you subscribed at{' '}
        <Link href={siteUrl} style={styles.link}>
          {siteUrl}
        </Link>
        {' '}· unsubscribe anytime
      </Text>
    </TerminalEmail>
  )
}

type ContactEmailProps = {
  intent: 'hi' | 'project' | 'job'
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

const intentTitle: Record<ContactEmailProps['intent'], string> = {
  hi: 'New message',
  project: 'New project inquiry',
  job: 'New job opportunity',
}

function DetailRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null
  return (
    <Text style={{ margin: '0 0 8px', fontSize: '13px', lineHeight: '1.6', color: '#c9c9c9' }}>
      <span style={{ color: '#8b8b8b' }}>{label}: </span>
      <span style={{ color: '#e6e6e6' }}>{value}</span>
    </Text>
  )
}

export function ContactNotificationEmail(props: ContactEmailProps) {
  const { intent, name, email, subject, message, projectType, budget, timeline, companyName, website, jobType } = props
  const title = intentTitle[intent]
  const preview = `${title} from ${name}`

  return (
    <TerminalEmail preview={preview}>
      <Text style={styles.prompt}>$ ./contact --new --intent={intent}</Text>
      <Text style={styles.output}>&gt; {title.toLowerCase()} received</Text>
      <Heading style={styles.heading}>{title}</Heading>

      <Section style={{ margin: '0 0 20px', padding: '16px', backgroundColor: '#111116', border: '1px solid #1f1f26', borderRadius: '8px' }}>
        <DetailRow label="From" value={name} />
        <DetailRow label="Email" value={email} />
        <DetailRow label="Intent" value={intentTitle[intent]} />
        <DetailRow label="Subject" value={subject} />
        <DetailRow label="Project type" value={projectType} />
        <DetailRow label="Budget" value={budget} />
        <DetailRow label="Timeline" value={timeline} />
        <DetailRow label="Role type" value={jobType} />
        <DetailRow label="Company" value={companyName} />
        {website ? (
          <Text style={{ margin: '0 0 8px', fontSize: '13px', lineHeight: '1.6', color: '#c9c9c9' }}>
            <span style={{ color: '#8b8b8b' }}>Website: </span>
            <Link href={website} style={styles.link}>{website}</Link>
          </Text>
        ) : null}
      </Section>

      <Text style={{ ...styles.prompt, margin: '0 0 10px' }}>$ cat message.txt</Text>
      <Section style={{ margin: '0 0 20px', padding: '16px', backgroundColor: '#0f0f13', borderLeft: `3px solid ${accent}`, borderRadius: '4px' }}>
        <Text style={{ margin: 0, fontSize: '14px', lineHeight: '1.75', color: '#d6d6d6', whiteSpace: 'pre-wrap' }}>
          {message}
        </Text>
      </Section>

      <Section style={{ margin: '0 0 8px' }}>
        <Link href={`mailto:${email}?subject=${encodeURIComponent(`Re: ${subject || title}`)}`} style={styles.button}>
          [Reply to {name} →]
        </Link>
      </Section>

      <Hr style={{ borderColor: '#1f1f26', margin: '24px 0 0' }} />
      <Text style={styles.footer}>
        # sent from the contact form at hollali.dev · reply directly to this email
      </Text>
    </TerminalEmail>
  )
}
