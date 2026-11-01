import type { Field } from 'payload'

import { hiddenField } from './hidden'

export const linkFields: Field[] = [
  {
    type: 'row',
    fields: [
      { name: 'label', type: 'text', required: true },
      { name: 'href', type: 'text', required: true },
    ],
  },
  hiddenField('Keep this link but leave it off the site.'),
]
