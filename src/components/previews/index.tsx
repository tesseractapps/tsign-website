import {
  ArrowDown,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  FileCheck2,
  FileText,
  Hourglass,
  Mail,
  PenLine,
  ShieldCheck,
  Type,
  Upload,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'

import { Mascot, type MascotPose } from '@/components/ui/Mascot'
import { cn } from '@/lib/cn'
import type { PreviewName } from '@/lib/preview-names'

type PreviewProps = { mascots?: boolean }

/**
 * Small product UI previews for CMS blocks, all in the shared `Frame`.
 * They're illustrations of real T-Sign screens with sample data, so they're hidden from
 * assistive tech and described by the surrounding copy instead.
 */

function Frame({
  title,
  status,
  tone = 'primary',
  children,
  outside,
  className,
}: {
  title?: string
  status?: string
  tone?: 'primary' | 'success' | 'warning'
  children: ReactNode
  /** Drawn around the frame rather than in it (a mascot standing beside it). */
  outside?: ReactNode
  className?: string
}) {
  return (
    <div aria-hidden className={cn('relative mx-auto w-full max-w-[520px] select-none', className)}>
      {outside}
      <div className="rounded-[22px] bg-white/60 p-1.5 shadow-float ring-1 ring-navy/5">
        <div className="overflow-hidden rounded-[17px] border border-line bg-white">
          {title && (
            <div className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3">
              <FileCheck2 className="size-4 shrink-0 text-primary" />
              <span className="min-w-0 truncate text-xs font-medium text-navy">{title}</span>
              {status && (
                <span
                  className={cn(
                    'ml-auto shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                    tone === 'success' && 'bg-success/10 text-success',
                    tone === 'warning' && 'bg-amber-500/10 text-amber-700',
                    tone === 'primary' && 'bg-primary-50 text-primary',
                  )}
                >
                  {status}
                </span>
              )}
            </div>
          )}
          <div className="p-5 sm:p-6">{children}</div>
        </div>
      </div>
    </div>
  )
}

/** Faint lines standing in for document text. */
function TextLines({ count = 3, className }: { count?: number; className?: string }) {
  const widths = ['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-2/3']
  return (
    <div className={cn('space-y-1.5', className)}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={cn('h-1.5 rounded-full bg-line', widths[i % widths.length])} />
      ))}
    </div>
  )
}

function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
  return (
    <span
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold',
        className ?? 'bg-primary-50 text-primary',
      )}
    >
      {initials}
    </span>
  )
}

/* Recipient colours, used to mark whose field is whose (as in the app). */
const markers = [
  { chip: 'bg-primary-50 text-primary', field: 'border-primary/40 bg-primary-50/70 text-primary' },
  { chip: 'bg-amber-100 text-amber-800', field: 'border-amber-400/50 bg-amber-50 text-amber-800' },
  {
    chip: 'bg-emerald-100 text-emerald-800',
    field: 'border-emerald-400/50 bg-emerald-50 text-emerald-800',
  },
]

function UploadPreview() {
  const files = [
    { name: 'Supplier agreement.pdf', type: 'PDF' },
    { name: 'Offer letter.docx', type: 'DOCX' },
    { name: 'Site induction form.doc', type: 'DOC' },
  ]
  return (
    <Frame>
      <div className="rounded-2xl border-[1.5px] border-dashed border-primary/30 bg-primary-50/40 px-5 py-7 text-center">
        <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-white text-primary shadow-card">
          <Upload className="size-5" />
        </span>
        <p className="mt-3 text-sm font-semibold text-navy">Drop a document here</p>
        <p className="mt-1 text-xs text-muted">PDF, DOC or DOCX</p>
        <p className="mt-3 text-xs font-semibold text-success">Nice. It’s in.</p>
      </div>
      <ul className="mt-4 space-y-2">
        {files.map((file, i) => (
          <li
            key={file.name}
            className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5"
          >
            <FileText className="size-4 shrink-0 text-primary" />
            <span className="min-w-0 flex-1 truncate text-sm text-navy">{file.name}</span>
            <span className="rounded-md bg-surface px-1.5 py-0.5 text-[10px] font-bold text-muted">
              {file.type}
            </span>
            {i === 0 ? (
              <CheckCircle2 className="size-4 text-success" />
            ) : (
              <span className="h-1.5 w-12 overflow-hidden rounded-full bg-line">
                <span
                  className={cn(
                    'block h-full rounded-full bg-primary',
                    i === 1 ? 'w-3/4' : 'w-1/3',
                  )}
                />
              </span>
            )}
          </li>
        ))}
      </ul>
    </Frame>
  )
}

function ChoicePreview() {
  const options: { title: string; text: string; icon: LucideIcon; selected?: boolean }[] = [
    { title: 'I am the only signer', text: 'Add your signature and you are done.', icon: PenLine },
    {
      title: 'Send it on',
      text: 'Add the people who need to act.',
      icon: Mail,
      selected: true,
    },
  ]
  return (
    <Frame title="Supplier agreement.pdf" status="Uploaded" tone="success">
      <p className="text-sm font-semibold text-navy">What would you like to do?</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {options.map(({ title, text, icon: OptionIcon, selected }) => (
          <div
            key={title}
            className={cn(
              'rounded-2xl border-[1.5px] p-4',
              selected
                ? 'border-primary bg-primary-50/60 ring-1 ring-primary'
                : 'border-line-strong',
            )}
          >
            <span
              className={cn(
                'flex size-10 items-center justify-center rounded-full',
                selected ? 'bg-primary text-white' : 'bg-primary-50 text-primary',
              )}
            >
              <OptionIcon className="size-4.5" />
            </span>
            <p className="mt-3 text-sm font-bold text-navy">{title}</p>
            <p className="mt-1 text-xs text-muted">{text}</p>
          </div>
        ))}
      </div>
    </Frame>
  )
}

function SentPreview() {
  const recipients = ['Claire Donovan', 'Jun Chen', 'Hannah Brooks']
  return (
    <Frame>
      <div className="flex flex-col items-center py-2 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="size-7" />
        </span>
        <p className="mt-4 text-lg font-bold text-navy">Sent ✓</p>
        <p className="mt-1 text-sm text-muted">Employment agreement.pdf is on its way.</p>
      </div>
      <ul className="mt-5 space-y-2">
        {recipients.map((name, i) => (
          <li
            key={name}
            className="flex items-center gap-3 rounded-xl border border-line px-3 py-2"
          >
            <Avatar name={name} className={markers[i].chip} />
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-navy">{name}</span>
            <span className="text-[11px] font-semibold text-muted">
              {i === 0 ? 'Notified' : 'Next in line'}
            </span>
          </li>
        ))}
      </ul>
    </Frame>
  )
}

function FieldsPreview() {
  return (
    <Frame title="Contractor agreement.pdf" status="Preparing">
      <div className="grid gap-5 sm:grid-cols-[1fr_150px]">
        <div className="rounded-xl border border-line p-4">
          <p className="text-xs font-bold text-navy">Contractor Agreement</p>
          <TextLines count={4} className="mt-3" />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <span
              className={cn(
                'rounded-lg border border-dashed px-2 py-2 text-[11px] font-semibold',
                markers[0].field,
              )}
            >
              Signature
            </span>
            <span
              className={cn(
                'rounded-lg border border-dashed px-2 py-2 text-[11px] font-semibold',
                markers[0].field,
              )}
            >
              Date signed
            </span>
            <span
              className={cn(
                'rounded-lg border border-dashed px-2 py-2 text-[11px] font-semibold',
                markers[1].field,
              )}
            >
              Signature
            </span>
            <span
              className={cn(
                'rounded-lg border border-dashed px-2 py-2 text-[11px] font-semibold',
                markers[1].field,
              )}
            >
              Company name
            </span>
          </div>
        </div>
        <div>
          <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">Fields</p>
          <ul className="mt-2 space-y-1.5 text-xs text-navy">
            {['Signature', 'Initials', 'Date signed', 'Name', 'Text', 'Checkbox'].map(
              (field, i) => (
                <li
                  key={field}
                  className={cn(
                    'rounded-lg border px-2.5 py-1.5',
                    i < 4 ? 'border-line' : 'border-primary/30 bg-primary-50/60',
                  )}
                >
                  {field}
                  {i >= 4 && <span className="ml-1 text-[10px] text-primary">custom</span>}
                </li>
              ),
            )}
          </ul>
        </div>
      </div>
    </Frame>
  )
}

function SignaturePreview() {
  const tabs: { label: string; icon: LucideIcon }[] = [
    { label: 'Draw', icon: PenLine },
    { label: 'Type', icon: Type },
    { label: 'Upload', icon: Upload },
  ]
  return (
    <Frame>
      <p className="text-sm font-semibold text-navy">Create your signature</p>
      <div className="mt-4 grid grid-cols-3 gap-1 rounded-full bg-surface p-1">
        {tabs.map(({ label, icon: TabIcon }, i) => (
          <span
            key={label}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold',
              i === 0 ? 'bg-white text-navy shadow-card' : 'text-muted',
            )}
          >
            <TabIcon className="size-3.5" />
            {label}
          </span>
        ))}
      </div>
      <div className="mt-4 rounded-xl border border-line bg-surface/60 px-4 pt-2 pb-3">
        <svg viewBox="0 0 200 48" className="h-14 w-full text-navy">
          <path
            d="M8 32c9-12 16-23 24-23 8 0-5 27 4 27 7 0 12-14 19-14 6 0 3 10 9 10 6 0 9-6 16-6 6 0 7 6 13 6 9 0 15-9 25-9 7 0 9 4 17 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
        <div className="h-px bg-line-strong" />
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {['Apply to All', 'Sign Individually', 'Review Each Field'].map((option, i) => (
          <span
            key={option}
            className={cn(
              'flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs',
              i === 0
                ? 'border-[1.5px] border-primary bg-primary-50/60 font-semibold text-navy'
                : 'border border-line font-medium text-body',
            )}
          >
            {i === 0 ? (
              <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary">
                <span className="size-1.5 rounded-full bg-white" />
              </span>
            ) : (
              <span className="size-4 shrink-0 rounded-full border-[1.5px] border-line-strong" />
            )}
            {option}
          </span>
        ))}
      </div>
    </Frame>
  )
}

function SignHerePreview() {
  return (
    <Frame title="Lease renewal.pdf" status="Page 3 of 5">
      <div className="relative space-y-3">
        <div className="rounded-xl border border-line p-4 opacity-60">
          <TextLines count={3} />
        </div>
        <div className="rounded-xl border border-line p-4">
          <TextLines count={2} />
          <div className="mt-4 flex items-end gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[11px] font-bold text-white shadow-cta">
              Sign here
              <ArrowDown className="size-3.5" />
            </span>
          </div>
          <div
            className={cn(
              'mt-2 rounded-lg border-[1.5px] border-dashed px-3 py-3 text-xs font-semibold',
              markers[0].field,
            )}
          >
            Tenant signature
          </div>
          <div
            className={cn(
              'mt-2 rounded-lg border border-dashed px-3 py-2 text-[11px] font-medium opacity-70',
              markers[1].field,
            )}
          >
            Landlord signature (Mateo Ruiz)
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-surface px-4 py-2.5 text-xs">
          <span className="font-medium text-navy">2 of 3 fields left for you</span>
          <span className="font-semibold text-primary">Next field</span>
        </div>
      </div>
    </Frame>
  )
}

const people = [
  { name: 'Claire Donovan', role: 'HR Manager', action: 'Signs' },
  { name: 'Jun Chen', role: 'Candidate', action: 'Signs' },
  { name: 'Hannah Brooks', role: 'Payroll', action: 'Gets a copy' },
]

function RecipientsPreview() {
  return (
    <Frame title="Employment agreement.pdf" status="3 recipients">
      <ul className="space-y-2.5">
        {people.map((person, i) => (
          <li
            key={person.name}
            className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5"
          >
            <Avatar name={person.name} className={markers[i].chip} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-navy">{person.name}</span>
              <span className="block truncate text-xs text-muted">{person.role}</span>
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                person.action === 'Signs' ? 'bg-primary-50 text-primary' : 'bg-surface text-muted',
              )}
            >
              {person.action === 'Signs' ? (
                <PenLine className="size-3" />
              ) : (
                <Copy className="size-3" />
              )}
              {person.action}
            </span>
          </li>
        ))}
      </ul>
    </Frame>
  )
}

function SigningOrderPreview({ mascots }: PreviewProps) {
  const steps = [
    { name: 'Claire Donovan', note: 'Signed 09:16', state: 'done' },
    { name: 'Jun Chen', note: 'Signing now', state: 'active' },
    { name: 'Hannah Brooks', note: 'Gets a copy when complete', state: 'waiting' },
  ]
  return (
    <Frame
      title="Employment agreement.pdf"
      status="One by one"
      // You, the sender, standing beside the order you set (wide screens, where there's room).
      outside={
        mascots && (
          <Mascot
            pose="neutral"
            className="absolute bottom-0 -left-16 z-10 hidden w-[72px] lg:block"
          />
        )
      }
    >
      <ol className="space-y-0">
        {steps.map((step, i) => (
          <li key={step.name} className="relative flex items-center gap-3 py-2.5">
            {i < steps.length - 1 && (
              <span className="absolute top-11 left-[15px] h-[calc(100%-1.75rem)] w-px bg-line-strong" />
            )}
            <span
              className={cn(
                'relative flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                step.state === 'done' && 'bg-success text-white',
                step.state === 'active' && 'bg-primary text-white ring-4 ring-primary/15',
                step.state === 'waiting' && 'border border-line-strong bg-white text-muted',
              )}
            >
              {step.state === 'done' ? <Check className="size-4" /> : i + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-navy">{step.name}</span>
              <span className="block text-xs text-muted">{step.note}</span>
            </span>
            {/* The recipient whose turn it is. */}
            {mascots && step.state === 'active' && (
              <Mascot pose="lavender-neutral" className="-my-3 w-11 shrink-0" />
            )}
          </li>
        ))}
      </ol>
    </Frame>
  )
}

function ParallelPreview() {
  const signers = [
    { name: 'Isabel Moreau', state: 'Signed' },
    { name: 'Daniel Okafor', state: 'Signed' },
    { name: 'Sofia Lindqvist', state: 'Viewing' },
  ]
  return (
    <Frame title="Board resolution.pdf" status="All at once">
      <div className="flex items-center justify-center gap-2 rounded-xl bg-surface py-2.5 text-xs font-semibold text-navy">
        <Mail className="size-4 text-primary" />
        Sent to everyone at 10:30
      </div>
      <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
        {signers.map((signer, i) => (
          <div key={signer.name} className="rounded-xl border border-line p-3 text-center">
            <Avatar name={signer.name} className={cn('mx-auto', markers[i].chip)} />
            <p className="mt-2 truncate text-xs font-semibold text-navy">{signer.name}</p>
            <p
              className={cn(
                'mt-1 text-[11px] font-semibold',
                signer.state === 'Signed' ? 'text-success' : 'text-primary',
              )}
            >
              {signer.state}
            </p>
          </div>
        ))}
      </div>
    </Frame>
  )
}

/** The product's own status microcopy. */
const statusNotes: Record<string, string> = {
  'Action Required': 'Your turn.',
  'Waiting for Others': 'Waiting on them…',
  'Expiring Soon': 'Clock’s ticking.',
  Completed: 'Nice. Done.',
}

/**
 * Who says each status note: you (white buddy, blue bubble) for your turn and your wait, the
 * people you sent it to (lavender buddy, lavender bubble) for their deadline and their signature.
 */
const statusMascots: Record<string, { pose: MascotPose; bubble: string }> = {
  'Action Required': { pose: 'surprised', bubble: 'border-primary-100 bg-primary-50' },
  'Waiting for Others': { pose: 'thinking', bubble: 'border-primary-100 bg-primary-50' },
  'Expiring Soon': { pose: 'lavender-surprised', bubble: 'border-lavender-100 bg-lavender-50' },
  Completed: { pose: 'lavender-happy', bubble: 'border-lavender-100 bg-lavender-50' },
}

function StatusPreview({ mascots }: PreviewProps) {
  const columns: { label: string; icon: LucideIcon; tone: string; docs: string[] }[] = [
    {
      label: 'Action Required',
      icon: PenLine,
      tone: 'text-primary bg-primary-50',
      docs: ['Site variation #14'],
    },
    {
      label: 'Waiting for Others',
      icon: Hourglass,
      tone: 'text-navy bg-surface',
      docs: ['Offer letter: J. Chen', 'Supplier NDA'],
    },
    {
      label: 'Expiring Soon',
      icon: Clock,
      tone: 'text-amber-700 bg-amber-500/10',
      docs: ['Lease renewal, 2 days'],
    },
    {
      label: 'Completed',
      icon: CheckCircle2,
      tone: 'text-success bg-success/10',
      docs: ['Consent form', 'Engagement letter'],
    },
  ]
  return (
    <Frame>
      <div className="grid gap-3 sm:grid-cols-2">
        {columns.map(({ label, icon: StatusIcon, tone, docs }) => (
          <div key={label} className="rounded-xl border border-line p-3">
            <p className="flex items-center gap-2 text-xs font-semibold text-navy">
              <span className={cn('flex size-6 items-center justify-center rounded-md', tone)}>
                <StatusIcon className="size-3.5" />
              </span>
              {label}
              {mascots && (
                <Mascot pose={statusMascots[label].pose} className="-my-3 ml-auto w-9 shrink-0" />
              )}
            </p>
            {mascots ? (
              // The tile's mascot, top right, says its note in a bubble pointing up at it.
              <p
                className={cn(
                  'mt-1.5 mr-1 ml-auto w-fit rounded-[12px_3px_12px_12px] border px-2 py-0.5 text-[11px] font-semibold text-navy',
                  statusMascots[label].bubble,
                )}
              >
                {statusNotes[label]}
              </p>
            ) : (
              <p className="mt-1 text-[11px] text-muted">{statusNotes[label]}</p>
            )}
            <ul className="mt-2 space-y-1.5">
              {docs.map((doc) => (
                <li
                  key={doc}
                  className="truncate rounded-lg bg-surface px-2.5 py-1.5 text-[11px] text-body"
                >
                  {doc}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Frame>
  )
}

function RemindersPreview() {
  const events = [
    { icon: Mail, label: 'Sent to Mateo Ruiz', time: 'Mon 09:00' },
    { icon: Bell, label: 'Reminder sent by you', time: 'Wed 14:20' },
    { icon: Clock, label: 'Automatic reminder: expires in 2 days', time: 'Fri 09:00' },
  ]
  return (
    <Frame title="Lease renewal.pdf" status="Expires Sun" tone="warning">
      <ol className="space-y-0">
        {events.map(({ icon: EventIcon, label, time }, i) => (
          <li key={label} className="relative flex items-center gap-3 py-2">
            {i < events.length - 1 && (
              <span className="absolute top-9 left-[15px] h-[calc(100%-1.25rem)] w-px bg-line-strong" />
            )}
            <span className="relative flex size-8 items-center justify-center rounded-lg bg-white text-primary shadow-card">
              <EventIcon className="size-4" />
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-navy">{label}</span>
            <time className="text-xs text-muted tabular-nums">{time}</time>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-white">
          <Bell className="size-3.5" />
          Nudge them →
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3.5 py-2 text-xs font-semibold text-navy">
          <Calendar className="size-3.5" />
          Change expiry
        </span>
      </div>
    </Frame>
  )
}

function AuditPreview() {
  const events = [
    { icon: Mail, label: 'Sent to Claire Donovan', time: '09:02' },
    { icon: Eye, label: 'Viewed by Claire Donovan', time: '09:14' },
    { icon: PenLine, label: 'Signed by Claire Donovan', time: '09:16' },
    { icon: Bell, label: 'Reminder sent to Jun Chen', time: '13:40' },
    { icon: Check, label: 'Completed by all parties', time: '15:05' },
  ]
  return (
    <Frame title="Audit trail" status="Completed" tone="success">
      <ol className="space-y-0">
        {events.map(({ icon: EventIcon, label, time }, i) => (
          <li key={label} className="relative flex items-center gap-3 py-2">
            {i < events.length - 1 && (
              <span className="absolute top-9 left-[15px] h-[calc(100%-1.25rem)] w-px bg-line-strong" />
            )}
            <span className="relative flex size-8 items-center justify-center rounded-lg bg-surface text-primary">
              <EventIcon className="size-4" />
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-navy">{label}</span>
            <time className="text-xs text-muted tabular-nums">{time}</time>
          </li>
        ))}
      </ol>
    </Frame>
  )
}

function CertificatePreview() {
  return (
    <Frame>
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success">
          <ShieldCheck className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-navy">Certificate of Completion</p>
          <p className="mt-0.5 truncate text-xs text-muted">Engagement letter.pdf</p>
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
        <div>
          <dt className="text-muted">Status</dt>
          <dd className="mt-0.5 font-semibold text-success">Completed</dd>
        </div>
        <div>
          <dt className="text-muted">Signers</dt>
          <dd className="mt-0.5 font-semibold text-navy">2 of 2</dd>
        </div>
        <div>
          <dt className="text-muted">Document ID</dt>
          <dd className="mt-0.5 font-mono text-[11px] text-navy">7F3A-91C2-4E08</dd>
        </div>
        <div>
          <dt className="text-muted">Digital signature</dt>
          <dd className="mt-0.5 font-semibold text-navy">Applied</dd>
        </div>
      </dl>
      <ul className="mt-5 space-y-2 border-t border-line pt-4">
        {['Isabel Moreau', 'Daniel Okafor'].map((name, i) => (
          <li key={name} className="flex items-center gap-3 text-xs">
            <Avatar name={name} className={markers[i].chip} />
            <span className="min-w-0 flex-1 font-medium text-navy">{name}</span>
            <span className="text-muted tabular-nums">
              {i === 0 ? '12 Oct, 10:41' : '12 Oct, 16:03'}
            </span>
          </li>
        ))}
      </ul>
    </Frame>
  )
}

function TemplatesPreview() {
  const templates = [
    { name: 'Offer letter', uses: 'Used 3 days ago' },
    { name: 'Contractor agreement', uses: 'Used last week' },
    { name: 'Mutual NDA', uses: 'Used yesterday' },
    { name: 'Lease renewal', uses: 'Used today' },
  ]
  return (
    <Frame>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-navy">Templates</p>
        <span className="rounded-full bg-primary px-3 py-1.5 text-[11px] font-semibold text-white">
          Use template
        </span>
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {templates.map((template, i) => (
          <li
            key={template.name}
            className={cn(
              'rounded-xl border p-3',
              i === 0 ? 'border-primary/40 bg-primary-50/50' : 'border-line',
            )}
          >
            <FileText className="size-4 text-primary" />
            <p className="mt-2 truncate text-xs font-semibold text-navy">{template.name}</p>
            <p className="mt-0.5 text-[11px] text-muted">{template.uses}</p>
          </li>
        ))}
      </ul>
    </Frame>
  )
}

function ContactsPreview() {
  const contacts = [
    { name: 'Claire Donovan', email: 'claire@haldenco.com', tag: 'Client' },
    { name: 'Mateo Ruiz', email: 'mateo.ruiz@mail.com', tag: 'Tenant' },
    { name: 'Grace Liu', email: 'grace@brightwater.io', tag: 'Supplier' },
    { name: 'Daniel Okafor', email: 'daniel@kestrel.co', tag: 'Client' },
  ]
  return (
    <Frame>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-navy">Contacts</p>
        <span className="rounded-full border border-line-strong px-3 py-1.5 text-[11px] font-semibold text-navy">
          Add contact
        </span>
      </div>
      <ul className="mt-4 space-y-2">
        {contacts.map((contact, i) => (
          <li
            key={contact.email}
            className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5"
          >
            <Avatar name={contact.name} className={markers[i % markers.length].chip} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-navy">{contact.name}</span>
              <span className="block truncate text-xs text-muted">{contact.email}</span>
            </span>
            <span className="rounded-md bg-surface px-2 py-0.5 text-[10px] font-semibold text-muted">
              {contact.tag}
            </span>
          </li>
        ))}
      </ul>
    </Frame>
  )
}

const previews: Record<PreviewName, (props: PreviewProps) => ReactNode> = {
  upload: UploadPreview,
  choice: ChoicePreview,
  sent: SentPreview,
  fields: FieldsPreview,
  signature: SignaturePreview,
  'sign-here': SignHerePreview,
  recipients: RecipientsPreview,
  'signing-order': SigningOrderPreview,
  parallel: ParallelPreview,
  status: StatusPreview,
  reminders: RemindersPreview,
  audit: AuditPreview,
  certificate: CertificatePreview,
  templates: TemplatesPreview,
  contacts: ContactsPreview,
}

/**
 * `mascots` adds the T-Sign mascots to the previews that have a part for them (signing order,
 * status). Only the home Journey turns it on, so the mascots stay rare.
 */
export function Preview({ name, mascots }: { name?: string | null } & PreviewProps) {
  const Component = name ? previews[name as PreviewName] : undefined
  return Component ? <Component mascots={mascots} /> : null
}
