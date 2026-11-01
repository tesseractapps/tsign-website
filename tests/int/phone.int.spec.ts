import { describe, expect, it } from 'vitest'

import { checkPhone, diallingCode } from '@/lib/phone'

const e164 = (raw: string, country: string, mobile = true) => {
  const result = checkPhone(raw, country, mobile)
  return result.ok ? result.e164 : result.error
}

describe('phone numbers', () => {
  it('shows the dialling code of the address country', () => {
    expect(diallingCode('AU')).toBe('+61')
    expect(diallingCode('IN')).toBe('+91')
    expect(diallingCode('')).toBe('')
  })

  it('reads a number however it is typed or pasted', () => {
    for (const raw of [
      '412 345 678',
      '0412 345 678',
      '0412-345-678',
      '(04) 1234 5678',
      '+61 412 345 678',
      '+61 (0) 412 345 678',
      '61 412 345 678',
      '0061 412 345 678',
      '0011 61 412 345 678',
      'tel:+61412345678',
      ' 0412.345.678 ',
    ]) {
      expect(e164(raw, 'AU'), raw).toBe('+61412345678')
    }
    expect(e164('(212) 555-0123', 'US')).toBe('+12125550123')
    expect(e164('1 212 555 0123', 'US')).toBe('+12125550123')
    expect(e164('011 1 212 555 0123', 'US')).toBe('+12125550123')
    expect(e164('098765 43210', 'IN')).toBe('+919876543210')
    expect(e164('+91-98765-43210', 'IN')).toBe('+919876543210')
    expect(e164('8123 4567', 'SG')).toBe('+6581234567')
  })

  it('shows the number after the dialling code once it is valid', () => {
    const result = checkPhone('0412345678', 'AU', true)
    expect(result.ok && result.national).toBe('412 345 678')
  })

  it('explains what is wrong', () => {
    expect(e164('', 'AU')).toBe('Enter a mobile number.')
    expect(e164('', 'AU', false)).toBe('Enter a phone number.')
    expect(e164('0412', 'AU')).toBe('This number is too short. Enter it like 412 345 678.')
    expect(e164('0412 345 678 999', 'AU')).toBe(
      'This isn’t a valid mobile number for Australia. Enter it like 412 345 678.',
    )
    expect(e164('+44 7400 123456', 'AU')).toBe(
      'This is a +44 number. Enter a mobile number for Australia, or change the country.',
    )
    // A landline for an individual's mobile, but fine as an organisation's phone.
    expect(e164('02 9876 5432', 'AU')).toBe('This looks like a landline. Enter a mobile number.')
    expect(e164('02 9876 5432', 'AU', false)).toBe('+61298765432')
    // The US can't tell mobiles from landlines, so any valid number is accepted.
    expect(e164('212 555 0123', 'US')).toBe('+12125550123')
    expect(e164('412 345 678', '')).toBe('Choose your country first.')
  })
})
