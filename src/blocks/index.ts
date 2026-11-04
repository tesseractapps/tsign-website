import type { Block, Field } from 'payload'

import { hiddenField } from '../fields/hidden'
import { iconField } from '../fields/icon'
import { previewOptions } from '../lib/preview-names'

/**
 * Reusable page sections for product and industry pages. Each block has a `variant` so pages built
 * from the same blocks can still look different. Rendered by `components/blocks/RenderBlocks.tsx`.
 * Keep React out of this file: payload.config.ts imports it.
 */

const variant = (options: { label: string; value: string }[], description: string): Field => ({
  name: 'variant',
  type: 'select',
  required: true,
  defaultValue: options[0].value,
  options,
  admin: { description },
})

const heading: Field = { name: 'heading', type: 'text' }
const intro: Field = {
  name: 'intro',
  type: 'textarea',
  admin: { description: 'One or two short sentences.' },
}

const preview = (description = 'A small product preview shown beside the text.'): Field => ({
  name: 'preview',
  type: 'select',
  options: previewOptions.map((o) => ({ ...o })),
  admin: { description },
})

export const HeroBlock: Block = {
  slug: 'hero',
  interfaceName: 'HeroBlock',
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    variant(
      [
        { label: 'Split: text beside a product preview', value: 'split' },
        { label: 'Navy: dark band with a product preview', value: 'navy' },
        { label: 'Statement: large type, no preview', value: 'statement' },
        { label: 'Showcase: centered, with the T sign intro film (home page)', value: 'showcase' },
      ],
      'Use one hero, as the first section.',
    ),
    {
      name: 'eyebrow',
      type: 'text',
      admin: { description: 'Optional small label above the heading.' },
    },
    { name: 'heading', type: 'text', required: true },
    { name: 'subheading', type: 'textarea', admin: { description: '20 words or fewer.' } },
    preview('Shown in the Split and Navy variants.'),
    {
      name: 'secondary',
      type: 'select',
      defaultValue: 'pricing',
      options: [
        { label: 'See pricing', value: 'pricing' },
        { label: 'Sign In', value: 'signin' },
        { label: 'None', value: 'none' },
      ],
      admin: { description: 'The second button, beside Start Free 7-Day Trial.' },
    },
  ],
}

export const FeaturesBlock: Block = {
  slug: 'features',
  interfaceName: 'FeaturesBlock',
  labels: { singular: 'Features', plural: 'Features' },
  fields: [
    variant(
      [
        { label: 'Bento: tiles of different sizes (3 to 5 items)', value: 'bento' },
        { label: 'Alternating rows with previews (2 or 3 items)', value: 'rows' },
        { label: 'Compact list in one panel (4 to 6 items)', value: 'list' },
      ],
      'Pick a different variant from the sections around it.',
    ),
    heading,
    intro,
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        iconField(),
        { name: 'title', type: 'text', required: true },
        { name: 'body', type: 'textarea' },
        preview('Used by the Bento (first tile) and Alternating rows variants.'),
      ],
    },
  ],
}

export const StepsBlock: Block = {
  slug: 'steps',
  interfaceName: 'StepsBlock',
  labels: { singular: 'Steps', plural: 'Steps' },
  fields: [
    variant(
      [
        { label: 'Numbered row', value: 'row' },
        { label: 'Timeline beside the heading', value: 'timeline' },
      ],
      'A short sequence, 3 to 5 steps.',
    ),
    heading,
    intro,
    {
      name: 'items',
      type: 'array',
      minRows: 2,
      maxRows: 6,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'body', type: 'textarea' },
      ],
    },
  ],
}

export const SectionsBlock: Block = {
  slug: 'sections',
  interfaceName: 'SectionsBlock',
  labels: { singular: 'Text sections', plural: 'Text sections' },
  fields: [
    variant(
      [
        { label: 'Editorial: heading beside the text, one per row', value: 'editorial' },
        { label: 'Stacked: one narrow reading column', value: 'stacked' },
        { label: 'Grid: two columns', value: 'grid' },
      ],
      'Short headed paragraphs. Without a block heading, each item heading is a page section (H2).',
    ),
    {
      ...heading,
      admin: { description: 'Optional. When set, item headings become sub-headings.' },
    },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'heading', type: 'text', required: true },
        { name: 'body', type: 'textarea', required: true },
      ],
    },
  ],
}

export const DocumentsBlock: Block = {
  slug: 'documents',
  interfaceName: 'DocumentsBlock',
  labels: { singular: 'Documents', plural: 'Documents' },
  fields: [
    variant(
      [
        { label: 'Grouped columns', value: 'grouped' },
        { label: 'Chips (all documents together)', value: 'chips' },
      ],
      'The documents a team signs most.',
    ),
    heading,
    intro,
    {
      name: 'groups',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'documents',
          type: 'array',
          fields: [{ name: 'name', type: 'text', required: true }],
        },
      ],
    },
  ],
}

export const WorkflowBlock: Block = {
  slug: 'workflow',
  interfaceName: 'WorkflowBlock',
  labels: { singular: 'Signing flow', plural: 'Signing flows' },
  fields: [
    variant(
      [
        { label: 'One by one (in order)', value: 'sequential' },
        { label: 'All at once', value: 'parallel' },
      ],
      'How the example document moves between people.',
    ),
    heading,
    intro,
    {
      name: 'documentName',
      type: 'text',
      required: true,
      admin: { description: 'e.g. Employment agreement' },
    },
    {
      name: 'participants',
      type: 'array',
      minRows: 2,
      maxRows: 5,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true },
            {
              name: 'role',
              type: 'text',
              admin: { description: 'Job title, e.g. Hiring manager' },
            },
            {
              name: 'action',
              type: 'select',
              required: true,
              defaultValue: 'signs',
              options: [
                { label: 'Signs', value: 'signs' },
                { label: 'Gets a copy', value: 'copy' },
              ],
            },
          ],
        },
      ],
    },
    { name: 'points', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
  ],
}

export const StatementBlock: Block = {
  slug: 'statement',
  interfaceName: 'StatementBlock',
  labels: { singular: 'Statement', plural: 'Statements' },
  fields: [
    variant(
      [
        { label: 'Navy band', value: 'navy' },
        { label: 'Light blue panel', value: 'tint' },
        { label: 'Plain, large type', value: 'plain' },
      ],
      'One strong, mostly text-led message.',
    ),
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'textarea' },
    {
      name: 'points',
      type: 'array',
      maxRows: 4,
      fields: [{ name: 'text', type: 'text', required: true }],
    },
  ],
}

const FaqBlock: Block = {
  slug: 'faq',
  interfaceName: 'FaqBlock',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  fields: [
    { ...heading, admin: { description: 'Defaults to "Frequently asked questions".' } },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
      ],
    },
  ],
}

export const CtaBlock: Block = {
  slug: 'cta',
  interfaceName: 'CtaBlock',
  labels: { singular: 'Call to action', plural: 'Calls to action' },
  fields: [
    variant(
      [
        { label: 'Navy band', value: 'navy' },
        { label: 'Light split', value: 'light' },
      ],
      'Buttons are always Start Free 7-Day Trial and Sign In.',
    ),
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'textarea' },
    {
      name: 'mascot',
      type: 'checkbox',
      label: 'Show the mascots',
      admin: {
        description:
          'The two mascots waving beside the buttons, on wide screens. On by default for industry pages.',
      },
    },
  ],
}

export const LinksBlock: Block = {
  slug: 'links',
  interfaceName: 'LinksBlock',
  labels: { singular: 'Related pages', plural: 'Related pages' },
  fields: [
    variant(
      [
        { label: 'Industries', value: 'industries' },
        { label: 'Product pages', value: 'products' },
      ],
      'Links to other pages. Leave the selection empty to show all (except this page).',
    ),
    heading,
    intro,
    {
      name: 'industries',
      type: 'relationship',
      relationTo: 'industries',
      hasMany: true,
      admin: { condition: (_, sibling) => sibling?.variant === 'industries' },
    },
    {
      name: 'products',
      type: 'relationship',
      relationTo: 'product-pages',
      hasMany: true,
      admin: { condition: (_, sibling) => sibling?.variant === 'products' },
    },
  ],
}

export const NoteBlock: Block = {
  slug: 'note',
  interfaceName: 'NoteBlock',
  labels: { singular: 'Note', plural: 'Notes' },
  fields: [
    {
      name: 'body',
      type: 'textarea',
      required: true,
      admin: { description: 'A short callout, e.g. a "check your requirements" note.' },
    },
  ],
}

/* Home page blocks */

export const JourneyBlock: Block = {
  slug: 'journey',
  interfaceName: 'JourneyBlock',
  labels: { singular: 'Product journey', plural: 'Product journeys' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      admin: { description: 'Optional. The "How It Works" menu link scrolls to this section.' },
    },
    {
      name: 'steps',
      type: 'array',
      minRows: 2,
      admin: {
        description:
          'One document, start to finish. On desktop the preview stays in view and changes as each step scrolls past.',
      },
      fields: [
        { name: 'heading', type: 'text', required: true },
        { name: 'body', type: 'textarea' },
        {
          name: 'note',
          type: 'text',
          admin: { description: 'Optional short product moment, e.g. "Nice. It\u2019s in."' },
        },
        { ...preview('The product state shown for this step.'), required: true } as Field,
      ],
    },
  ],
}

export const TrustBlock: Block = {
  slug: 'trust',
  interfaceName: 'TrustBlock',
  labels: { singular: 'Logos and badges', plural: 'Logos and badges' },
  fields: [
    { name: 'logosHeading', type: 'text', defaultValue: 'Trusted by teams who sign every day' },
    {
      name: 'logos',
      type: 'array',
      labels: { singular: 'Logo', plural: 'Logos' },
      admin: {
        description:
          'Client logos shown in the strip. The site shows only the image, with the name as its alt text; a logo without an image shows the name instead.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'name',
              type: 'text',
              required: true,
              admin: { description: 'The client’s name, read out by screen readers.' },
            },
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { mimeType: { contains: 'image' } },
              admin: { description: 'A transparent PNG or SVG works best.' },
            },
          ],
        },
      ],
    },
    { name: 'badgesHeading', type: 'text' },
    { name: 'badgesIntro', type: 'textarea' },
    {
      name: 'badges',
      type: 'array',
      fields: [
        iconField(),
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
      ],
    },
  ],
}

export const TestimonialsBlock: Block = {
  slug: 'testimonials',
  interfaceName: 'TestimonialsBlock',
  labels: { singular: 'Testimonials', plural: 'Testimonials' },
  fields: [
    heading,
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      maxRows: 3,
      admin: { description: 'The first one is featured. Keep quotes to three lines.' },
      fields: [
        { name: 'quote', type: 'textarea', required: true },
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true },
            { name: 'role', type: 'text' },
            { name: 'company', type: 'text' },
          ],
        },
      ],
    },
  ],
}

export const IndustryShowcaseBlock: Block = {
  slug: 'industryShowcase',
  interfaceName: 'IndustryShowcaseBlock',
  labels: { singular: 'Industry showcase', plural: 'Industry showcases' },
  fields: [
    heading,
    intro,
    {
      name: 'industries',
      type: 'relationship',
      relationTo: 'industries',
      hasMany: true,
      maxRows: 4,
      admin: { description: 'Up to four. Leave empty to show the industries marked "featured".' },
    },
  ],
}

export const PricingPreviewBlock: Block = {
  slug: 'pricingPreview',
  interfaceName: 'PricingPreviewBlock',
  labels: { singular: 'Pricing preview', plural: 'Pricing previews' },
  fields: [
    heading,
    intro,
    {
      name: 'trialPoints',
      type: 'array',
      admin: { description: 'How the trial works, in short lines.' },
      fields: [{ name: 'text', type: 'text', required: true }],
    },
  ],
}

// Every section can be switched off without deleting it (filtered in RenderBlocks).
for (const block of [
  HeroBlock,
  FeaturesBlock,
  StepsBlock,
  SectionsBlock,
  DocumentsBlock,
  WorkflowBlock,
  StatementBlock,
  FaqBlock,
  CtaBlock,
  LinksBlock,
  NoteBlock,
  JourneyBlock,
  TrustBlock,
  TestimonialsBlock,
  IndustryShowcaseBlock,
  PricingPreviewBlock,
]) {
  block.fields.unshift(hiddenField('Keep this section but leave it off the page.'))
}

/** The page builder field shared by product and industry pages. */
export const layoutField: Field = {
  name: 'layout',
  type: 'blocks',
  required: true,
  minRows: 1,
  blocks: [
    HeroBlock,
    FeaturesBlock,
    SectionsBlock,
    StepsBlock,
    DocumentsBlock,
    WorkflowBlock,
    StatementBlock,
    LinksBlock,
    NoteBlock,
    FaqBlock,
    CtaBlock,
  ],
}

/** The home page builder: every page block plus the home-only ones. */
export const homeLayoutField: Field = {
  name: 'layout',
  type: 'blocks',
  required: true,
  minRows: 1,
  blocks: [
    HeroBlock,
    TrustBlock,
    JourneyBlock,
    FeaturesBlock,
    SectionsBlock,
    StatementBlock,
    TestimonialsBlock,
    IndustryShowcaseBlock,
    PricingPreviewBlock,
    StepsBlock,
    DocumentsBlock,
    WorkflowBlock,
    LinksBlock,
    NoteBlock,
    FaqBlock,
    CtaBlock,
  ],
}
