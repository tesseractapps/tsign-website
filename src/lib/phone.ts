/**
 * Phone numbers in the pre-checkout form. The dialling code comes from the address country and is
 * shown fixed beside the field, so people type the rest of the number. Whatever they type or paste
 * is read leniently: spaces, dashes, brackets, dots, `tel:`, a leading trunk `0`, the `+` or `00`
 * international form, or the dialling code typed without a `+`.
 *
 * Uses the full ("max") metadata, so numbers are checked against each country's real number ranges
 * and a mobile can be told from a landline. Pure, so it runs in the browser and on the server.
 */
import {
  getCountryCallingCode,
  isSupportedCountry,
  parsePhoneNumberFromString,
  type CountryCode,
  type PhoneNumber,
} from 'libphonenumber-js/max'

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' })
const countryName = (code: string) => countryNames.of(code) ?? code

/** The fixed dialling code shown beside the field, e.g. "+61", or "" without a (known) country. */
export function diallingCode(country: string) {
  return isSupportedCountry(country) ? `+${getCountryCallingCode(country as CountryCode)}` : ''
}

/** An example of the part people type, after the dialling code. */
export function phoneExample(country: string) {
  return (
    { AU: '412 345 678', US: '212 555 0100', CA: '416 555 0100', IN: '98765 43210' }[country] ??
    { SG: '8123 4567', NZ: '21 123 4567', GB: '7400 123456' }[country] ??
    'Phone number…'
  )
}

/** International dialling prefixes people paste numbers with, longest first. */
const EXIT_CODES = ['0011', '011', '00']

/** The ways `raw` could be read: as typed, and in international form when it looks like one. */
function readings(raw: string, country: string): string[] {
  const value = raw.replace(/^\s*tel:/i, '').trim()
  const digits = value.replace(/\D/g, '')
  if (!digits) return []
  if (value.startsWith('+')) return [`+${digits}`]
  const options = [digits]
  for (const exit of EXIT_CODES) {
    if (digits.startsWith(exit)) options.push(`+${digits.slice(exit.length)}`)
  }
  // The dialling code typed without a "+", e.g. "61 412 345 678".
  const code = diallingCode(country).slice(1)
  if (code && digits.startsWith(code)) options.push(`+${digits}`)
  return options
}

type PhoneCheck =
  { ok: true; number: PhoneNumber; e164: string; national: string } | { ok: false; error: string }

/**
 * Reads and checks a phone number for `country` (the address country). `mobile` also requires a
 * mobile number, for individual accounts. The error is ready to show under the field.
 */
export function checkPhone(raw: string, country: string, mobile: boolean): PhoneCheck {
  const kind = mobile ? 'mobile number' : 'phone number'
  if (!raw.replace(/\D/g, '')) return { ok: false, error: `Enter a ${kind}.` }
  if (!diallingCode(country)) {
    // No country yet: only a full international number can be read.
    const number = parsePhoneNumberFromString(raw.trim())
    if (!number?.isValid()) return { ok: false, error: 'Choose your country first.' }
    return result(number, mobile, kind)
  }

  const code = getCountryCallingCode(country as CountryCode)
  let otherCountry: PhoneNumber | undefined
  for (const reading of readings(raw, country)) {
    const number = parsePhoneNumberFromString(reading, country as CountryCode)
    if (!number?.isValid()) continue
    if (number.countryCallingCode === code) return result(number, mobile, kind)
    otherCountry ??= number
  }
  if (otherCountry) {
    return {
      ok: false,
      error: `This is a +${otherCountry.countryCallingCode} number. Enter a ${kind} for ${countryName(country)}, or change the country.`,
    }
  }
  const length = raw.replace(/\D/g, '').length
  const example = phoneExample(country)
  return {
    ok: false,
    error:
      length < 6
        ? `This number is too short. Enter it like ${example}.`
        : `This isn’t a valid ${kind} for ${countryName(country)}. Enter it like ${example}.`,
  }
}

function result(number: PhoneNumber, mobile: boolean, kind: string): PhoneCheck {
  const type = number.getType()
  // Some countries (the US, Canada) can't tell mobiles from landlines: allow those.
  if (mobile && type && type !== 'MOBILE' && type !== 'FIXED_LINE_OR_MOBILE') {
    return {
      ok: false,
      error:
        type === 'FIXED_LINE'
          ? 'This looks like a landline. Enter a mobile number.'
          : `This isn’t a ${kind}. Enter a mobile number.`,
    }
  }
  const international = number.formatInternational()
  return {
    ok: true,
    number,
    e164: number.number,
    // What's shown in the field after the fixed dialling code: "412 345 678".
    national: international.replace(`+${number.countryCallingCode}`, '').trim(),
  }
}
