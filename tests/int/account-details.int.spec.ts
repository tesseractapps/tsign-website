import { describe, expect, it } from 'vitest'

import {
  addressFormat,
  identifiersFor,
  parseAccountDetails,
  validateAccountDetails,
} from '@/lib/account-details'
import { subdivisionsFor } from '@/lib/subdivisions'

const signup = ['AU', 'US', 'IN', 'CA', 'SG']

/** A valid local mobile number for each launch country. */
const mobiles: Record<string, string> = {
  AU: '0412 345 678',
  US: '212 555 0123',
  IN: '98765 43210',
  CA: '416 555 0123',
  SG: '8123 4567',
}

/** A complete form for `country`, with `extra` fields overriding. */
const form = (country: string, extra: Record<string, unknown> = {}) =>
  parseAccountDetails(
    {
      accountType: 'individual',
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.com',
      phone: mobiles[country] ?? '+61 412 345 678',
      country,
      line1: '1 Main Street',
      city: 'Somewhere',
      acceptTerms: true,
      ...extra,
    },
    signup,
  )

const org = (country: string, extra: Record<string, unknown> = {}) =>
  form(country, {
    accountType: 'organisation',
    organisationName: 'Acme',
    businessType: 'Company',
    ...extra,
  })

describe('address form', () => {
  it('lists every state or province for the launch countries, and none for Singapore', () => {
    expect(subdivisionsFor('AU')).toHaveLength(8)
    expect(subdivisionsFor('US')).toHaveLength(51) // 50 states and DC
    expect(subdivisionsFor('CA')).toHaveLength(13)
    expect(subdivisionsFor('IN')).toHaveLength(36)
    expect(subdivisionsFor('SG')).toBeNull()
    for (const country of ['AU', 'US', 'CA', 'IN']) {
      const codes = subdivisionsFor(country)!.map((s) => s.code)
      expect(new Set(codes).size).toBe(codes.length)
    }
  })

  it('accepts only state codes from the chosen country', () => {
    expect(form('AU', { state: 'nsw', postalCode: '2000' }).address.state).toBe('NSW')
    // California is a US state, not an Australian one.
    const wrong = form('AU', { state: 'CA', postalCode: '2000' })
    expect(wrong.address.state).toBe('')
    expect(validateAccountDetails(wrong).state).toBe('Choose a state or territory.')
    expect(validateAccountDetails(form('IN', { state: '', postalCode: '400001' })).state).toBe(
      'Choose a state or union territory.',
    )
  })

  it('saves Telangana as ISO’s TS, and nothing else', () => {
    expect(form('IN', { state: 'TS', postalCode: '500081' }).address.state).toBe('TS')
    expect(form('IN', { state: 'TG', postalCode: '500081' }).address.state).toBe('')
  })

  it('saves phone numbers with their dialling code, reading local ones by the address country', () => {
    expect(form('IN', { phone: '98765 43210', state: 'TS', postalCode: '500081' }).phone).toBe(
      '+919876543210',
    )
    expect(form('AU', { phone: '0412 345 678', state: 'NSW', postalCode: '2000' }).phone).toBe(
      '+61412345678',
    )
    expect(form('US', { phone: '(212) 555-0123', state: 'NY', postalCode: '10001' }).phone).toBe(
      '+12125550123',
    )
    // The dialling code follows the address country, so another country's number is flagged.
    expect(
      validateAccountDetails(form('SG', { phone: '+91 98765 43210', postalCode: '018956' })).phone,
    ).toBe('This is a +91 number. Enter a mobile number for Singapore, or change the country.')
    const short = form('IN', { phone: '98765', state: 'TS', postalCode: '500081' })
    expect(validateAccountDetails(short).phone).toBe(
      'This number is too short. Enter it like 98765 43210.',
    )
  })

  it('asks organisations for a mobile number too', () => {
    const landline = org('AU', { phone: '02 9876 5432', state: 'NSW', postalCode: '2000' })
    expect(validateAccountDetails(landline).phone).toBe(
      'This looks like a landline. Enter a mobile number.',
    )
  })

  it('checks each country’s postcode format', () => {
    const postal = (country: string, postalCode: string, state = '') =>
      validateAccountDetails(form(country, { postalCode, state })).postalCode
    expect(postal('AU', '2000', 'NSW')).toBeUndefined()
    expect(postal('AU', '200', 'NSW')).toBe('Check the postcode. It should look like 2000.')
    expect(postal('US', '94105', 'CA')).toBeUndefined()
    expect(postal('US', '941051234', 'CA')).toBeUndefined()
    expect(postal('US', '9410', 'CA')).toBe('Check the ZIP code. It should look like 94105.')
    expect(postal('CA', 'm5v2t6', 'ON')).toBeUndefined()
    expect(postal('CA', 'D5V 2T6', 'ON')).toContain('Check the postal code')
    expect(postal('IN', '400001', 'MH')).toBeUndefined()
    expect(postal('IN', '040001', 'MH')).toContain('Check the PIN code')
    expect(postal('SG', '018956')).toBeUndefined()
    expect(postal('SG', '')).toBe('Enter a postal code.')
    expect(form('US', { postalCode: '941051234' }).address.postalCode).toBe('94105-1234')
    expect(form('CA', { postalCode: 'm5v2t6' }).address.postalCode).toBe('M5V 2T6')
  })

  it('asks Singapore for neither a state nor a city', () => {
    const details = form('SG', { state: 'X', city: '', postalCode: '018956' })
    expect(details.address).toMatchObject({ state: '', city: 'Singapore' })
    expect(validateAccountDetails(details)).toEqual({})
    expect(addressFormat('SG').hasState).toBe(false)
  })

  it('uses each country’s labels and phone example', () => {
    expect(addressFormat('AU')).toMatchObject({
      stateLabel: 'State or territory',
      cityLabel: 'Suburb',
      postalLabel: 'Postcode',
    })
    expect(addressFormat('US')).toMatchObject({ stateLabel: 'State', postalLabel: 'ZIP code' })
    expect(addressFormat('CA').stateLabel).toBe('Province or territory')
    expect(addressFormat('IN').postalLabel).toBe('PIN code')
    expect(
      validateAccountDetails(form('IN', { phone: 'x', state: 'MH', postalCode: '400001' })).phone,
    ).toBe('Enter a mobile number.')
  })
})

describe('organisation identifiers', () => {
  it('offers optional GST numbers in Canada and Singapore', () => {
    const ca = identifiersFor('CA').find((id) => id.key === 'ca_gst_hst')!
    expect(ca.required('Company')).toBe(false)
    expect(ca.isValid(ca.normalize('123456789 RT 0001'))).toBe(true)
    expect(ca.isValid(ca.normalize('123456789 RC 0001'))).toBe(false)
    expect(ca.format!('123456789rt0001')).toBe('123456789 RT 0001')

    const sg = identifiersFor('SG').find((id) => id.key === 'sg_gst')!
    expect(sg.required('Company')).toBe(false)
    expect(sg.isValid(sg.normalize('M2-1234567-8'))).toBe(true)
    expect(sg.isValid(sg.normalize('201912345K'))).toBe(true)
    expect(sg.isValid(sg.normalize('X2-1234567-8'))).toBe(false)
  })

  it('checks a GSTIN against the state and the PAN', () => {
    const india = (state: string, gstin: string, pan = 'AAAPL1234C') =>
      validateAccountDetails(
        org('IN', {
          state,
          postalCode: '400001',
          phone: '+91 98765 43210',
          id_in_pan: pan,
          id_in_gst: gstin,
        }),
      ).id_in_gst
    expect(india('MH', '27AAAPL1234C1ZE')).toBeUndefined()
    expect(india('KA', '27AAAPL1234C1ZE')).toBe(
      'This GSTIN is registered in another state. Check it’s the one for Karnataka.',
    )
    expect(india('MH', '27AAAPL9999C1ZA')).toBe(
      'This GSTIN doesn’t match the PAN. Characters 3 to 12 of a GSTIN are the PAN.',
    )
    // The merged UT accepts GSTINs from the former Daman and Diu.
    expect(india('DH', '25AAAPL1234C1ZI')).toBeUndefined()
    // Right shape, wrong check character: a typo.
    expect(india('MH', '27AAAPL1234C1Z5')).toBe('This isn’t a valid GSTIN. Check each digit for a typo.')
  })
})

describe('registration and tax numbers, typed or pasted', () => {
  /** The error for one identifier, or undefined when it's accepted. */
  const check = (country: string, key: string, value: string, extra: Record<string, unknown> = {}) => {
    const id = identifiersFor(country).find((i) => i.key === key)!
    const details = org(country, { [`id_${key}`]: value, ...extra })
    return { error: validateAccountDetails(details)[`id_${key}`], saved: details.identifiers[key], id }
  }

  it('accepts numbers with any spacing, separators, case or label pasted along', () => {
    for (const abn of ['51824753556', '51 824 753 556', '51-824-753-556', 'ABN: 51 824 753 556']) {
      expect(check('AU', 'au_abn', abn, { state: 'NSW', postalCode: '2000' }), abn).toMatchObject({
        error: undefined,
        saved: '51824753556',
      })
    }
    expect(check('US', 'us_ein', '12 3456789', { state: 'NY', postalCode: '10001' })).toMatchObject({
      error: undefined,
      saved: '12-3456789',
    })
    expect(check('SG', 'sg_uen', ' 201912345k ', { postalCode: '018956' })).toMatchObject({
      error: undefined,
      saved: '201912345K',
    })
    expect(check('IN', 'in_pan', 'aaapl 1234 c', { state: 'MH', postalCode: '400001' }).saved).toBe(
      'AAAPL1234C',
    )
  })

  it('catches typos with check digits', () => {
    const au = { state: 'NSW', postalCode: '2000' }
    expect(check('AU', 'au_abn', '51 824 753 557', au).error).toBe(
      'This isn’t a valid ABN. Check each digit for a typo.',
    )
    expect(check('AU', 'au_acn', '004 085 616', au).error).toBeUndefined()
    expect(check('AU', 'au_acn', '004 085 617', au).error).toContain('typo')
    const ca = { state: 'ON', postalCode: 'M5V 2T6' }
    expect(check('CA', 'ca_bn', '123 456 782', ca).error).toBeUndefined()
    expect(check('CA', 'ca_bn', '123 456 789', ca).error).toContain('typo')
    expect(check('US', 'us_ein', '07-1234567', { state: 'NY', postalCode: '10001' }).error).toContain(
      'typo',
    )
  })

  it('flags letters typed into a number instead of dropping them', () => {
    expect(check('AU', 'au_abn', 'abc', { state: 'NSW', postalCode: '2000' }).error).toBe(
      'Check the ABN. It should look like 51 824 753 556.',
    )
  })

  it('reads a full GST/HST account pasted into the BN field, and matches the two', () => {
    const ca = { state: 'ON', postalCode: 'M5V 2T6' }
    expect(check('CA', 'ca_bn', '123456782 RT 0001', ca).saved).toBe('123456782')
    expect(
      check('CA', 'ca_gst_hst', '123456782rt0001', { ...ca, id_ca_bn: '123 456 782' }).error,
    ).toBeUndefined()
    expect(
      check('CA', 'ca_gst_hst', '876543216 RT 0001', { ...ca, id_ca_bn: '123 456 782' }).error,
    ).toBe('This GST/HST number doesn’t match the Business Number. It starts with the BN.')
  })

  it('checks a PAN’s holder type', () => {
    const india = { state: 'MH', postalCode: '400001' }
    expect(check('IN', 'in_pan', 'AAACL1234C', india).error).toBeUndefined()
    expect(check('IN', 'in_pan', 'AAAXL1234C', india).error).toContain('Check the PAN')
  })

  it('handles the formats of countries beyond launch', () => {
    const id = (country: string, key: string) => identifiersFor(country).find((i) => i.key === key)!
    const crn = id('GB', 'gb_crn')
    expect(crn.normalize('1234567')).toBe('01234567')
    expect(crn.normalize('sc12345')).toBe('SC012345')
    expect(crn.isValid(crn.normalize('SC12345'))).toBe(true)

    const vat = id('GB', 'gb_vat')
    for (const raw of ['GB 980 7806 84', '980780684', 'gb980780684']) {
      const value = vat.normalize(raw)
      expect(vat.isValid(value) && vat.checksum!(value), raw).toBe(true)
    }
    expect(vat.checksum!(vat.normalize('980780685'))).toBe(false)

    const nzbn = id('NZ', 'nz_nzbn')
    expect(nzbn.checksum!(nzbn.normalize('9429041234563'))).toBe(true)
    expect(nzbn.checksum!(nzbn.normalize('9429041234564'))).toBe(false)
    const ird = id('NZ', 'nz_gst')
    expect(ird.checksum!(ird.normalize('49-091-850'))).toBe(true)
    expect(ird.checksum!(ird.normalize('136-410-132'))).toBe(true)
    expect(ird.checksum!(ird.normalize('136-410-133'))).toBe(false)

    const de = id('DE', 'eu_vat')
    expect(de.isValid(de.normalize('DE 123.456.789'))).toBe(true)
    expect(de.isValid(de.normalize('123456789'))).toBe(true)
    expect(de.isValid(de.normalize('DE 12345678'))).toBe(false)
    const gr = id('GR', 'eu_vat')
    expect(gr.normalize('GR123456789')).toBe('EL123456789')
    expect(gr.isValid('EL123456789')).toBe(true)
    const nl = id('NL', 'eu_vat')
    expect(nl.isValid(nl.normalize('nl 1234.56.789.B01'))).toBe(true)
  })
})
