import type { Footer, Header, HomePage, Seo } from '@/payload-types'

/**
 * Default site content. The seed script writes it to Payload, and pages fall back to it
 * when a global hasn't been filled in yet, so the site always renders.
 */

type GlobalData<T> = Omit<T, 'id' | 'updatedAt' | 'createdAt' | 'globalType'>

export const defaultHeader: GlobalData<Header> = {
  navLinks: [
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'Industries', href: '/industries' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Billing', href: '/billing' },
    { label: 'Contact Us', href: '/contact' },
  ],
}

export const defaultFooter: GlobalData<Footer> = {
  tagline: 'Sign it. Sort it. Move on.',
  columns: [
    {
      title: 'Product',
      links: [
        { label: 'Electronic Signatures', href: '/electronic-signatures' },
        { label: 'Document Workflows', href: '/document-workflows' },
        { label: 'Tracking & Reminders', href: '/tracking-reminders' },
        { label: 'Audit Trail', href: '/audit-trail' },
        { label: 'View all industries', href: '/industries' },
      ],
    },
    {
      title: 'Account',
      links: [
        { label: 'Pricing', href: '/pricing' },
        { label: 'Start Free 7-Day Trial', href: '/start-free-trial' },
        { label: 'Sign In', href: '/sign-in' },
        { label: 'Contact Us', href: '/contact' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy', href: '/privacy' },
        { label: 'Terms', href: '/terms' },
      ],
    },
  ],
  // Add real T sign accounts here once they exist.
  socials: [
    { platform: 'linkedin', url: 'https://www.linkedin.com/company/tsignapp/' },
    { platform: 'youtube', url: 'https://www.youtube.com/@Tsignapp' },
    { platform: 'facebook', url: 'https://www.facebook.com/profile.php?id=61596410334271' },
    { platform: 'instagram', url: 'https://www.instagram.com/tsignapp/' },
  ],
}

export const defaultHomePage: GlobalData<HomePage> = {
  meta: {
    title: 'T sign | Electronic Signature & Document Workflow Software',
    description:
      'Prepare, sign, send and track documents with T sign. Start a free 7-day trial and upgrade to paid plans with no document limits.',
  },
  // Source: TSign_Content.docx v3.0, section 2 (Homepage).
  layout: [
    {
      blockType: 'hero',
      variant: 'showcase',
      eyebrow: 'No document limits on paid plans',
      heading: 'Got something to sign? T sign it.',
      subheading:
        'Send it. Sign it. Track it. Simple electronic signatures and document workflows for individuals and teams.',
      secondary: 'signin',
    },
    {
      blockType: 'features',
      variant: 'bento',
      heading: 'Simple signing. Clear progress.',
      items: [
        {
          icon: 'send',
          title: 'Send it your way.',
          body: 'Sign it yourself or send it to the people who need to act.',
          preview: 'recipients',
        },
        {
          icon: 'clock',
          title: 'Know what’s next.',
          body: 'See what needs action, what’s waiting, what’s nearly due and what’s done.',
        },
        {
          icon: 'layers',
          title: 'Do it once. Use it again.',
          body: 'Save reusable templates and keep regular contacts ready for next time.',
        },
      ],
    },
    {
      blockType: 'journey',
      heading: 'From upload to completion.',
      steps: [
        {
          heading: 'Upload it.',
          body: 'PDF, DOC or DOCX. Drop it in.',
          note: 'Nice. It’s in.',
          preview: 'upload',
        },
        {
          heading: 'Your document. Your way.',
          body: 'Sign it yourself or send it on.',
          note: 'Your call.',
          preview: 'choice',
        },
        {
          heading: 'Set the flow.',
          body: 'One by one. Or all at once. Keep the order when it matters. Move faster when it doesn’t.',
          preview: 'signing-order',
        },
        { heading: 'Ready? Off it goes.', note: 'Sent ✓', preview: 'sent' },
        {
          heading: 'Okay… where’s my document?',
          body: 'See what needs you, what’s waiting on someone else, what’s nearly due and what’s done.',
          note: 'Your turn. Waiting on them… Clock’s ticking. Nice. Done.',
          preview: 'status',
        },
      ],
    },
    {
      blockType: 'statement',
      variant: 'plain',
      heading: 'Sign what you need. No document limits.',
      body: '5 documents? Keep going. 50? Keep going. 500? Keep going.',
    },
    {
      blockType: 'industryShowcase',
      heading: 'Built for the way you work.',
      intro:
        'T sign is designed for businesses across industries. The examples below show common document workflows, not a limit on who can use the platform.',
    },
    {
      blockType: 'trust',
      logosHeading: 'Trusted by teams across industries.',
      // Placeholder names, kept by decision until real, approved logos are available.
      logos: [
        { name: 'Halden & Co' },
        { name: 'Brightwater Realty' },
        { name: 'Kestrel Freight' },
        { name: 'Mosaic Health' },
        { name: 'Lumen Legal' },
        { name: 'Arbor Finance' },
      ],
    },
    {
      blockType: 'testimonials',
      heading: 'Teams sign faster with T sign',
      // Placeholder quotes, kept by decision until real, approved testimonials are available.
      items: [
        {
          quote:
            'We moved every offer letter to T sign and cut four days from our time-to-hire. Candidates sign from their phones before we have hung up the call.',
          name: 'Isabel Moreau',
          role: 'Head of People',
          company: 'Halden & Co',
        },
        {
          quote:
            'Our reps close contracts on the same call instead of waiting a week for paperwork.',
          name: 'Daniel Okafor',
          role: 'VP Sales',
          company: 'Kestrel Freight',
        },
        {
          quote:
            'The audit certificate gives compliance exactly what they need, and clients find signing easy.',
          name: 'Sofia Lindqvist',
          role: 'Operations Lead',
          company: 'Lumen Legal',
        },
      ],
    },
    {
      blockType: 'pricingPreview',
      heading: 'Pick what fits.',
      intro: 'Two simple options. No document limits on paid plans.',
    },
    {
      blockType: 'faq',
      heading: 'Frequently Asked Questions',
      items: [
        {
          question: 'What is T sign?',
          answer:
            'T sign is electronic signature and document workflow software for preparing, sending, signing and tracking documents in one place.',
        },
        {
          question: 'Can I try T sign before I subscribe?',
          answer:
            'Yes. T sign includes a free 7-day trial for eligible new accounts. A valid payment method is required to activate the trial.',
        },
        {
          question: 'Can I sign my own documents?',
          answer:
            'Yes. T sign supports self-signing as well as sending documents to other people when they need to act.',
        },
        {
          question: 'Can I send documents to other people?',
          answer:
            'Yes. Add multiple recipients, prepare the document and send it through the T sign workflow.',
        },
        {
          question: 'Can I track a document after I send it?',
          answer:
            'Yes. T sign keeps document status visible so you can see what needs action, what is waiting, what is expiring and what is complete.',
        },
        {
          question: 'Are there document limits?',
          answer:
            'Paid plans are designed without document limits. The 7-day trial has a small usage allowance so you can experience the core workflow before upgrading.',
        },
        {
          question: 'Can businesses in different industries use T sign?',
          answer:
            'Yes. T sign is designed as horizontal electronic signature and document workflow software for businesses across industries. Specific legal, regulatory or identity requirements may vary by sector and use case.',
        },
      ],
    },
    { blockType: 'cta', variant: 'navy', heading: 'Got a document? T sign it.' },
  ],
}

/** SEO defaults: the copy that used to be hard-coded in page metadata. */
export const defaultSeo: GlobalData<Seo> = {
  allowIndexing: true,
  siteName: 'T sign',
  defaultTitle: 'T sign | Electronic Signature & Document Workflow Software',
  defaultDescription:
    'Prepare, sign, send and track documents with T sign. Start a free 7-day trial and upgrade to paid plans with no document limits.',
  legalName: 'T sign',
  pricing: {
    title: 'T sign Pricing | Individual & Business eSignature Plans',
    description:
      'Compare T sign Individual and Business plans, start a free 7-day trial and move to paid access with simple signing, clear tracking and no document limits.',
  },
  contact: {
    title: 'Contact',
    description: 'Talk to the T sign team about plans, onboarding or anything else.',
  },
  industries: {
    title: 'Electronic Signature Software by Industry',
    description:
      'Explore how businesses across industries use T sign for electronic signatures, document workflows, tracking, reminders and repeatable document processes.',
  },
  startTrial: {
    title: 'Start Free 7-Day Trial',
    description:
      'Try T sign free for 7 days. Choose Individual or Business, set up your account and experience the core signing workflow before paid access begins.',
  },
  blog: {
    title: 'Blog',
    description:
      'Practical guides to electronic signatures, signing order and document workflows from the T sign team.',
  },
}
