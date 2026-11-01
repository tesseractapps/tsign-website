/** The contact form's Enquiry Type choices, shared by the form, `/api/contact` and the inbox. */
export const enquiryTypes = [
  'General Enquiry',
  'Product',
  'Pricing',
  'Account Support',
  'Partnership',
  'Other',
] as const

type EnquiryType = (typeof enquiryTypes)[number]

export const isEnquiryType = (value: unknown): value is EnquiryType =>
  enquiryTypes.includes(value as EnquiryType)
