/**
 * The pre-checkout account form: shared by the dialog (client) and /api/checkout (server).
 * Individual and organisation accounts collect different fields, and organisations are asked for
 * the registration and tax identifiers of their country (`identifiersFor`).
 *
 * Imported by the Payload config, so keep this file free of React and server-only code.
 */

import { checkPhone } from './phone'

import { findSubdivision, subdivisionsFor } from './subdivisions'

export const accountTypes = ['individual', 'organisation'] as const
export type AccountType = (typeof accountTypes)[number]

/** Stored and sent (Stripe metadata, Salesforce) exactly as shown in the dropdown. */
export const businessTypes = [
  'Sole trader',
  'Partnership',
  'Company',
  'Trust',
  'Non-profit or charity',
  'Government body',
  'Other',
] as const
export type BusinessType = (typeof businessTypes)[number]

/** ISO 3166-1 alpha-2 codes; display names come from `Intl.DisplayNames`. */
export const countryCodes = (
  'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW ' +
  'BY BZ CA CD CF CG CH CI CK CL CM CN CO CR CV CW CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FK FM ' +
  'FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IS IT JE ' +
  'JM JO JP KE KG KH KI KM KN KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM ' +
  'MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PR ' +
  'PS PT PW PY QA RE RO RS RW SA SB SC SE SG SH SI SK SL SM SN SO SR SS ST SV SX SZ TC TD TG TH TJ TL TM ' +
  'TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WS XK YE YT ZA ZM ZW'
).split(' ')

const EU = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(
  ' ',
)

/** Countries without a postal code system in everyday use. */
const NO_POSTAL_CODE = ['AE', 'AG', 'AO', 'BS', 'BZ', 'BW', 'FJ', 'HK', 'QA', 'TV', 'ZW']

/** How a country's address is asked for: labels, which parts are needed, and postcode rules. */
type AddressFormat = {
  /** False when addresses have no state (Singapore): the field is hidden. */
  hasState: boolean
  stateRequired: boolean
  stateLabel: string
  cityLabel: string
  /** Set for city-states: the city is always this, so the field is hidden. */
  fixedCity?: string
  postalLabel: string
  postalRequired: boolean
  postalPlaceholder: string
  normalizePostal: (value: string) => string
  /** Format check, for countries whose postcodes have one fixed shape. */
  isPostalValid?: (value: string) => boolean
}

const upperTrim = (value: string) => value.trim().toUpperCase()
const noSpaces = (value: string) => value.replace(/\s/g, '')

/** "A1A1A1" or "a1a 1a1" → "A1A 1A1". */
const canadianPostcode = (value: string) => {
  const v = value.replace(/[^0-9A-Za-z]/g, '').toUpperCase()
  return v.length === 6 ? `${v.slice(0, 3)} ${v.slice(3)}` : upperTrim(value)
}

/** "941051234" → "94105-1234". */
const zipCode = (value: string) => noSpaces(value).replace(/^(\d{5})-?(\d{4})$/, '$1-$2')

export function addressFormat(country: string): AddressFormat {
  const base: AddressFormat = {
    hasState: true,
    stateRequired: false,
    stateLabel: 'State or province',
    cityLabel: 'City',
    postalLabel: 'Postal code',
    postalRequired: !NO_POSTAL_CODE.includes(country),
    postalPlaceholder: 'Postcode…',
    normalizePostal: upperTrim,
  }
  switch (country) {
    case 'AU':
      return {
        ...base,
        stateRequired: true,
        stateLabel: 'State or territory',
        cityLabel: 'Suburb',
        postalLabel: 'Postcode',
        postalPlaceholder: '2000',
        normalizePostal: noSpaces,
        isPostalValid: (v) => /^\d{4}$/.test(v),
      }
    case 'US':
      return {
        ...base,
        stateRequired: true,
        stateLabel: 'State',
        postalLabel: 'ZIP code',
        postalPlaceholder: '94105',
        normalizePostal: zipCode,
        isPostalValid: (v) => /^\d{5}(-\d{4})?$/.test(v),
      }
    case 'CA':
      return {
        ...base,
        stateRequired: true,
        stateLabel: 'Province or territory',
        postalPlaceholder: 'M5V 2T6',
        normalizePostal: canadianPostcode,
        // Canada Post never uses D, F, I, O, Q or U, nor W or Z as the first letter.
        isPostalValid: (v) =>
          /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z] \d[ABCEGHJ-NPRSTV-Z]\d$/.test(v),
      }
    case 'IN':
      return {
        ...base,
        stateRequired: true,
        stateLabel: 'State or union territory',
        postalLabel: 'PIN code',
        postalPlaceholder: '400001',
        normalizePostal: noSpaces,
        isPostalValid: (v) => /^[1-9]\d{5}$/.test(v),
      }
    case 'SG':
      return {
        ...base,
        hasState: false,
        fixedCity: 'Singapore',
        postalPlaceholder: '018956',
        normalizePostal: noSpaces,
        isPostalValid: (v) => /^\d{6}$/.test(v),
      }
    default:
      return base
  }
}

/** "Postcode" → "postcode" for use mid-sentence, leaving acronyms ("ZIP code", "PIN code") alone. */
const midSentence = (label: string) => (/^[A-Z]{2}/.test(label) ? label : label.toLowerCase())

export type Identifier = {
  /** Form key, stored as `identifiers[].type` in Payload. */
  key: string
  label: string
  placeholder: string
  required: (businessType: BusinessType | '') => boolean
  /** Stripe tax ID type, when Stripe supports this identifier on the customer. */
  stripeType?: string
  normalize: (value: string) => string
  /** Format check (length and characters). */
  isValid: (value: string) => boolean
  /** Check-digit test, for identifiers that have one (ABN, ACN). Runs after `isValid` passes. */
  checksum?: (value: string) => boolean
  /** Display format applied while typing or pasting (spaces, dashes, capitals). Display only. */
  format?: (value: string) => string
}

/**
 * Groups characters as typed: `grouped([2, 3, 3, 3])('51824')` → "51 824". A separator is only added
 * once the next group has started, so deleting from the end never leaves a trailing space.
 */
const grouped =
  (sizes: number[], separator = ' ', allowed = /[^0-9]/g) =>
  (value: string) => {
    const chars = value
      .replace(allowed, '')
      .toUpperCase()
      .slice(
        0,
        sizes.reduce((a, b) => a + b, 0),
      )
    const parts: string[] = []
    let start = 0
    for (const size of sizes) {
      if (start >= chars.length) break
      parts.push(chars.slice(start, start + size))
      start += size
    }
    return parts.join(separator)
  }

/** Capitals with no spaces, for identifiers that are written as one block (PAN, GSTIN, VAT…). */
const upperBlock = (max: number) => (value: string) =>
  value
    .replace(/[^0-9A-Za-z]/g, '')
    .toUpperCase()
    .slice(0, max)

/** UK VAT: "GB 123 4567 89", with an optional 3-digit branch suffix. */
function formatGbVat(value: string) {
  const digits = value.replace(/\D/g, '')
  if (!digits)
    return value
      .replace(/[^A-Za-z]/g, '')
      .toUpperCase()
      .slice(0, 2)
  return `GB ${grouped([3, 4, 2, 3])(digits)}`
}

/** Canadian GST/HST number: "123456789 RT 0001". */
function formatCaGstHst(value: string) {
  const v = upperBlock(15)(value)
  return [v.slice(0, 9), v.slice(9, 11), v.slice(11)].filter(Boolean).join(' ')
}

/** Singapore UEN: businesses (8 digits + letter), local companies (9 digits + letter), others (T/S/R…). */
const isUen = (v: string) => /^(\d{8}[A-Z]|\d{9}[A-Z]|[RST]\d{2}[A-Z]{2}\d{4}[A-Z])$/.test(v)

/** Digits only: drops spaces, dashes, dots, slashes and labels pasted with the number ("ABN "). */
const digitsOnly = (value: string) => value.replace(/\D/g, '')
/** Letters and digits in capitals: drops every separator however it was typed or pasted. */
const compact = (value: string) => value.replace(/[^0-9A-Za-z]/g, '').toUpperCase()

/** Luhn (mod 10), used by Canada's Business Number. */
function luhn(value: string) {
  let sum = 0
  for (let i = 0; i < value.length; i++) {
    let d = Number(value[value.length - 1 - i])
    if (i % 2 === 1) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return sum % 10 === 0
}

/** GS1 check digit (the last of 13), used by the NZBN. */
function gs1Checksum(value: string) {
  const sum = [...value.slice(0, -1)].reduce((acc, d, i) => acc + Number(d) * (i % 2 ? 3 : 1), 0)
  return (10 - (sum % 10)) % 10 === Number(value.at(-1))
}

/** Inland Revenue check digit for NZ IRD (GST) numbers, padded to 9 digits. */
function irdChecksum(value: string) {
  const digits = value.padStart(9, '0')
  const base = digits.slice(0, 8)
  const check = Number(digits[8])
  for (const weights of [
    [3, 2, 7, 6, 5, 4, 3, 2],
    [7, 4, 3, 2, 5, 2, 7, 6],
  ]) {
    const remainder = [...base].reduce((acc, d, i) => acc + Number(d) * weights[i]!, 0) % 11
    if (remainder === 0) return check === 0
    const digit = 11 - remainder
    if (digit !== 10) return digit === check
  }
  return false
}

/** HMRC check for a UK VAT number: the weighted digits plus the last two divide by 97 (or with 55 added). */
function gbVatChecksum(value: string) {
  const digits = value.replace(/^GB/, '').slice(0, 9)
  const total =
    [...digits.slice(0, 7)].reduce((acc, d, i) => acc + Number(d) * (8 - i), 0) +
    Number(digits.slice(7, 9))
  return total % 97 === 0 || (total + 55) % 97 === 0
}

/** GSTIN check character: base-36 weights 1 and 2 over the first 14 characters. */
function gstinChecksum(value: string) {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const sum = [...value.slice(0, 14)].reduce((acc, c, i) => {
    const product = chars.indexOf(c) * (i % 2 ? 2 : 1)
    return acc + Math.floor(product / 36) + (product % 36)
  }, 0)
  return chars[(36 - (sum % 36)) % 36] === value[14]
}

/** IRS EIN prefixes that have never been issued. */
const UNUSED_EIN_PREFIXES = '00 07 08 09 17 18 19 28 29 49 69 70 78 79 89 96 97'.split(' ')

/** UK company numbers are 8 characters: "1234567" is "01234567", "SC12345" is "SC012345". */
function companiesHouseNumber(value: string) {
  const v = compact(value)
  const match = /^([A-Z]{2})?(\d{1,8})$/.exec(v)
  if (!match) return v
  const [, prefix = '', digits] = match
  return prefix + digits!.padStart(8 - prefix.length, '0')
}

/** Each EU country's VAT number after its prefix (the EU's VIES formats). */
const EU_VAT: Record<string, RegExp> = {
  AT: /^U\d{8}$/,
  BE: /^[01]\d{9}$/,
  BG: /^\d{9,10}$/,
  CY: /^\d{8}[A-Z]$/,
  CZ: /^\d{8,10}$/,
  DE: /^\d{9}$/,
  DK: /^\d{8}$/,
  EE: /^\d{9}$/,
  EL: /^\d{9}$/,
  ES: /^[A-Z0-9]\d{7}[A-Z0-9]$/,
  FI: /^\d{8}$/,
  FR: /^[0-9A-HJ-NP-Z]{2}\d{9}$/,
  HR: /^\d{11}$/,
  HU: /^\d{8}$/,
  IE: /^(\d{7}[A-W][A-I]?|\d[A-Z]\d{5}[A-W])$/,
  IT: /^\d{11}$/,
  LT: /^(\d{9}|\d{12})$/,
  LU: /^\d{8}$/,
  LV: /^\d{11}$/,
  MT: /^\d{8}$/,
  NL: /^\d{9}B\d{2}$/,
  PL: /^\d{10}$/,
  PT: /^\d{9}$/,
  RO: /^[1-9]\d{1,9}$/,
  SE: /^\d{10}01$/,
  SI: /^\d{8}$/,
  SK: /^\d{10}$/,
}

/** ATO check: subtract 1 from the first digit, weight the digits, and the sum must divide by 89. */
function abnChecksum(value: string) {
  const weights = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19]
  const sum = [...value].reduce(
    (acc, d, i) => acc + (Number(d) - (i === 0 ? 1 : 0)) * weights[i]!,
    0,
  )
  return sum % 89 === 0
}

/** ASIC check digit: the last digit is the complement of the weighted sum of the first eight. */
function acnChecksum(value: string) {
  const sum = [...value.slice(0, 8)].reduce((acc, d, i) => acc + Number(d) * (8 - i), 0)
  return (10 - (sum % 10)) % 10 === Number(value[8])
}

const always = () => true
const never = () => false
const unlessSoleTrader = (type: BusinessType | '') => type !== 'Sole trader'
const ifCompany = (type: BusinessType | '') => type === 'Company'

/** The registration and tax identifiers an organisation in `country` is asked for. */
export function identifiersFor(country: string): Identifier[] {
  switch (country) {
    case 'AU':
      return [
        {
          key: 'au_abn',
          label: 'ABN',
          placeholder: '51 824 753 556',
          required: always,
          stripeType: 'au_abn',
          normalize: digitsOnly,
          isValid: (v) => /^\d{11}$/.test(v),
          checksum: abnChecksum,
          format: grouped([2, 3, 3, 3]),
        },
        {
          key: 'au_acn',
          label: 'ACN',
          placeholder: '004 085 616',
          required: ifCompany,
          normalize: digitsOnly,
          isValid: (v) => /^\d{9}$/.test(v),
          checksum: acnChecksum,
          format: grouped([3, 3, 3]),
        },
      ]
    case 'NZ':
      return [
        {
          key: 'nz_nzbn',
          label: 'NZBN',
          placeholder: '9429041234567',
          required: unlessSoleTrader,
          normalize: digitsOnly,
          isValid: (v) => /^94\d{11}$/.test(v),
          checksum: gs1Checksum,
          format: grouped([13]),
        },
        {
          key: 'nz_gst',
          label: 'GST number',
          placeholder: '123-456-789',
          required: never,
          stripeType: 'nz_gst',
          normalize: digitsOnly,
          isValid: (v) => /^\d{8,9}$/.test(v),
          checksum: irdChecksum,
          format: grouped([3, 3, 3], '-'),
        },
      ]
    case 'US':
      return [
        {
          key: 'us_ein',
          label: 'EIN',
          placeholder: '12-3456789',
          required: unlessSoleTrader,
          stripeType: 'us_ein',
          normalize: (v) => digitsOnly(v).replace(/^(\d{2})(\d{7})$/, '$1-$2'),
          isValid: (v) => /^\d{2}-\d{7}$/.test(v),
          checksum: (v) => !UNUSED_EIN_PREFIXES.includes(v.slice(0, 2)),
          format: grouped([2, 7], '-'),
        },
      ]
    case 'CA':
      return [
        {
          key: 'ca_bn',
          label: 'Business Number (BN)',
          placeholder: '123 456 789',
          required: unlessSoleTrader,
          stripeType: 'ca_bn',
          // A full program account ("123456789 RT 0001") pasted here keeps its BN.
          normalize: (v) => {
            const digits = digitsOnly(v)
            return /^\d{9}[A-Z]{2}\d{4}$/.test(compact(v)) ? digits.slice(0, 9) : digits
          },
          isValid: (v) => /^\d{9}$/.test(v),
          checksum: luhn,
          format: grouped([3, 3, 3]),
        },
        {
          key: 'ca_gst_hst',
          label: 'GST/HST number',
          placeholder: '123456789 RT 0001',
          required: never,
          stripeType: 'ca_gst_hst',
          normalize: compact,
          // The 9-digit BN, the RT (GST/HST) program code and a 4-digit account number.
          isValid: (v) => /^\d{9}RT\d{4}$/.test(v),
          checksum: (v) => luhn(v.slice(0, 9)),
          format: formatCaGstHst,
        },
      ]
    case 'SG':
      return [
        {
          key: 'sg_uen',
          label: 'UEN',
          placeholder: '201912345K',
          required: unlessSoleTrader,
          stripeType: 'sg_uen',
          normalize: compact,
          isValid: isUen,
          format: upperBlock(10),
        },
        {
          key: 'sg_gst',
          label: 'GST registration number',
          placeholder: 'M90312345A',
          required: never,
          stripeType: 'sg_gst',
          normalize: compact,
          // IRAS numbers (M + 9 characters), or the UEN for businesses registered with one.
          isValid: (v) => /^M[0-9A-Z]\d{7}[0-9A-Z]$/.test(v) || isUen(v),
          format: upperBlock(10),
        },
      ]
    case 'GB':
      return [
        {
          key: 'gb_crn',
          label: 'Companies House number',
          placeholder: '01234567',
          required: ifCompany,
          normalize: companiesHouseNumber,
          isValid: (v) => /^([A-Z]{2}\d{6}|\d{8})$/.test(v),
          format: upperBlock(8),
        },
        {
          key: 'gb_vat',
          label: 'VAT number',
          placeholder: 'GB 123 4567 89',
          required: never,
          stripeType: 'gb_vat',
          normalize: (v) => (/^\d/.test(compact(v)) ? `GB${compact(v)}` : compact(v)),
          isValid: (v) => /^GB(\d{9}|\d{12})$/.test(v),
          checksum: gbVatChecksum,
          format: formatGbVat,
        },
      ]
    case 'IN':
      return [
        {
          key: 'in_pan',
          label: 'PAN',
          placeholder: 'AAAPL1234C',
          required: always,
          normalize: compact,
          // The 4th letter is the holder type (C company, F firm, T trust, P person…).
          isValid: (v) => /^[A-Z]{3}[ABCFGHJLPT][A-Z]\d{4}[A-Z]$/.test(v),
          format: upperBlock(10),
        },
        {
          key: 'in_gst',
          label: 'GSTIN',
          placeholder: '22AAAAA0000A1Z5',
          required: never,
          stripeType: 'in_gst',
          normalize: compact,
          isValid: (v) => /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v),
          checksum: gstinChecksum,
          format: upperBlock(15),
        },
      ]
    default:
      if (EU.includes(country)) {
        // Greece uses EL as its VAT prefix.
        const prefix = country === 'GR' ? 'EL' : country
        return [
          {
            key: 'eu_reg',
            label: 'Company registration number',
            placeholder: 'Registration number…',
            required: ifCompany,
            normalize: (v) => v.trim().replace(/\s+/g, ' ').toUpperCase(),
            isValid: (v) => /^[A-Z0-9][A-Z0-9 ./-]{1,29}$/.test(v),
          },
          {
            key: 'eu_vat',
            label: 'VAT number',
            placeholder: `${prefix}123456789`,
            required: never,
            stripeType: 'eu_vat',
            // With or without the prefix; Greek numbers are often written with GR instead of EL.
            normalize: (v) => {
              const value = country === 'GR' ? compact(v).replace(/^GR/, 'EL') : compact(v)
              return value.startsWith(prefix) ? value : `${prefix}${value}`
            },
            format: upperBlock(16),
            isValid: (v) => v.startsWith(prefix) && (EU_VAT[prefix]?.test(v.slice(2)) ?? false),
          },
        ]
      }
      return [
        {
          key: 'tax_id',
          label: 'Tax or registration number',
          placeholder: 'Tax ID…',
          required: never,
          normalize: (v) => v.trim().replace(/\s+/g, ' ').toUpperCase(),
          isValid: (v) => /^[A-Z0-9][A-Z0-9 ./-]{1,29}$/.test(v),
        },
      ]
  }
}

type Address = {
  line1: string
  line2: string
  city: string
  state: string
  postalCode: string
  country: string
}

export type AccountDetails = {
  accountType: AccountType
  /** The individual, or the organisation's primary contact. */
  firstName: string
  lastName: string
  email: string
  /** A mobile number, for individuals and an organisation's primary contact alike. */
  phone: string
  address: Address
  organisationName: string
  tradingName: string
  businessType: BusinessType | ''
  /** Normalized identifier values keyed by `Identifier.key`. Organisation accounts only. */
  identifiers: Record<string, string>
  acceptTerms: boolean
}

/** Error messages keyed by form field name (`id_<key>` for identifiers). */
export type AccountErrors = Record<string, string>

/** Shown when the email already has a T-Sign account (Salesforce), with a sign-in link. */
export const EMAIL_EXISTS = 'An account with this email already exists.'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const isEmail = (value: string) => EMAIL.test(value)
const phoneE164 = (raw: string, country: string, mobile: boolean) => {
  const phone = checkPhone(raw, country, mobile)
  return phone.ok ? phone.e164 : raw
}

const clean = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

/**
 * Reads the flat form fields (as sent by the dialog) into account details. `allowedCountries` are
 * the countries that can sign up (Billing → Countries in the CMS); others are dropped.
 */
export function parseAccountDetails(input: unknown, allowedCountries: string[]): AccountDetails {
  const body = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const accountType: AccountType =
    body.accountType === 'organisation' ? 'organisation' : 'individual'
  const country = clean(body.country, 2).toUpperCase()
  const format = addressFormat(country)
  const state = clean(body.state, 100)
  const states = subdivisionsFor(country)
  const businessType = clean(body.businessType, 50)
  const isOrg = accountType === 'organisation'

  const identifiers: Record<string, string> = {}
  if (isOrg) {
    for (const id of identifiersFor(country)) {
      const raw = clean(body[`id_${id.key}`], 60)
      // Something typed that normalizes to nothing (letters in an ABN) stays, so it's reported.
      if (raw) identifiers[id.key] = id.normalize(raw) || raw
    }
  }

  return {
    accountType,
    firstName: clean(body.firstName, 100),
    lastName: clean(body.lastName, 100),
    email: clean(body.email, 320),
    // E.164 (`+61412345678`) when valid, as Stripe and Salesforce expect; as typed otherwise, for the error.
    phone: phoneE164(clean(body.phone, 60), country, true),
    address: {
      line1: clean(body.line1, 200),
      line2: clean(body.line2, 200),
      city: format.fixedCity ?? clean(body.city, 100),
      // Countries with a state list take only its codes (`NSW`).
      state: !format.hasState
        ? ''
        : states
          ? (findSubdivision(country, state.toUpperCase())?.code ?? '')
          : state,
      postalCode: format.normalizePostal(clean(body.postalCode, 20)),
      country: allowedCountries.includes(country) ? country : '',
    },
    organisationName: isOrg ? clean(body.organisationName, 200) : '',
    tradingName: isOrg ? clean(body.tradingName, 200) : '',
    businessType:
      isOrg && businessTypes.includes(businessType as BusinessType)
        ? (businessType as BusinessType)
        : '',
    identifiers,
    acceptTerms: body.acceptTerms === true || body.acceptTerms === 'on',
  }
}

/**
 * A GSTIN embeds the state it's registered in (first two digits) and the business's PAN
 * (characters 3 to 12), so both must match the rest of the form.
 */
function gstinMismatch({ identifiers, address }: AccountDetails): string | null {
  const gstin = identifiers.in_gst
  if (!gstin || !/^\d{2}[A-Z]{5}\d{4}[A-Z]/.test(gstin)) return null
  const state = findSubdivision('IN', address.state)
  if (state?.gst && !state.gst.includes(gstin.slice(0, 2)))
    return `This GSTIN is registered in another state. Check it’s the one for ${state.name}.`
  if (identifiers.in_pan && gstin.slice(2, 12) !== identifiers.in_pan)
    return 'This GSTIN doesn’t match the PAN. Characters 3 to 12 of a GSTIN are the PAN.'
  return null
}

export function validateAccountDetails(details: AccountDetails): AccountErrors {
  const errors: AccountErrors = {}
  const isOrg = details.accountType === 'organisation'
  const { address } = details
  const format = addressFormat(address.country)

  if (isOrg) {
    if (!details.organisationName) errors.organisationName = 'Enter the organisation’s legal name.'
    if (!details.businessType) errors.businessType = 'Choose a business type.'
  }
  if (!details.firstName) errors.firstName = 'Enter a first name.'
  if (!details.lastName) errors.lastName = 'Enter a last name.'
  if (!details.email) errors.email = 'Enter an email address.'
  else if (!EMAIL.test(details.email)) errors.email = 'Enter an email like name@company.com.'
  // A mobile number on both forms.
  const phone = checkPhone(details.phone, address.country, true)
  if (!phone.ok) errors.phone = phone.error

  if (!address.country) errors.country = 'Choose a country.'
  if (!address.line1) errors.line1 = 'Enter a street address.'
  if (!address.city) errors.city = `Enter a ${midSentence(format.cityLabel)}.`
  if (address.country && format.stateRequired && !address.state)
    errors.state = subdivisionsFor(address.country)
      ? `Choose a ${midSentence(format.stateLabel)}.`
      : `Enter a ${midSentence(format.stateLabel)}.`
  const postal = midSentence(format.postalLabel)
  if (address.country && format.postalRequired && !address.postalCode)
    errors.postalCode = `Enter a ${postal}.`
  else if (address.postalCode && format.isPostalValid && !format.isPostalValid(address.postalCode))
    errors.postalCode = `Check the ${postal}. It should look like ${format.postalPlaceholder}.`

  if (isOrg && address.country) {
    for (const id of identifiersFor(address.country)) {
      const value = details.identifiers[id.key]
      if (!value) {
        if (id.required(details.businessType)) errors[`id_${id.key}`] = `Enter the ${id.label}.`
      } else if (!id.isValid(value)) {
        errors[`id_${id.key}`] = `Check the ${id.label}. It should look like ${id.placeholder}.`
      } else if (id.checksum && !id.checksum(value)) {
        // Right shape, but the check digits don't add up: almost always a typo.
        errors[`id_${id.key}`] = `This isn’t a valid ${id.label}. Check each digit for a typo.`
      }
    }
  }

  if (isOrg && address.country === 'IN') {
    const gstinError = gstinMismatch(details)
    if (gstinError && !errors.id_in_gst) errors.id_in_gst = gstinError
  }
  // A GST/HST number starts with the business's BN.
  const { ca_bn: bn, ca_gst_hst: gstHst } = details.identifiers
  if (isOrg && address.country === 'CA' && bn && gstHst && !errors.id_ca_bn && !errors.id_ca_gst_hst) {
    if (!gstHst.startsWith(bn))
      errors.id_ca_gst_hst = 'This GST/HST number doesn’t match the Business Number. It starts with the BN.'
  }

  if (!details.acceptTerms)
    errors.acceptTerms = 'Please accept the Terms of Service and Privacy Policy.'
  return errors
}

export const fullName = (details: Pick<AccountDetails, 'firstName' | 'lastName'>) =>
  `${details.firstName} ${details.lastName}`.trim()

/**
 * Every filled-in form field as flat Stripe metadata (string values, keys up to 40 characters).
 * Empty fields are left out, since an empty value means "delete this key" to Stripe.
 */
export function accountMetadata(
  details: AccountDetails,
  acceptedTermsAt: string,
): Record<string, string> {
  const isOrg = details.accountType === 'organisation'
  const { address } = details
  const fields: Record<string, string> = {
    accountType: details.accountType,
    firstName: details.firstName,
    lastName: details.lastName,
    email: details.email,
    phone: details.phone,
    addressLine1: address.line1,
    addressLine2: address.line2,
    addressCity: address.city,
    addressState: address.state,
    addressPostalCode: address.postalCode,
    addressCountry: address.country,
    ...(isOrg && {
      organisationName: details.organisationName,
      tradingName: details.tradingName,
      businessType: details.businessType,
      ...Object.fromEntries(
        Object.entries(details.identifiers).map(([key, value]) => [`id_${key}`, value]),
      ),
    }),
    acceptedTerms: details.acceptTerms ? 'true' : 'false',
    acceptedTermsAt,
  }
  return Object.fromEntries(
    Object.entries(fields)
      .filter(([, value]) => value)
      .map(([key, value]) => [key, value.slice(0, 500)]),
  )
}
