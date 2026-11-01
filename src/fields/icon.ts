import type { Field } from 'payload'

import { iconNames } from '../lib/icon-names'

/** Icon picker. Values are keys in `lib/icon-names.ts`, rendered by `components/ui/Icon.tsx`. */
export const iconField = (overrides: Partial<Field> = {}): Field =>
  ({ name: 'icon', type: 'select', options: [...iconNames], ...overrides }) as Field
