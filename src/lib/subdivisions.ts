/**
 * States, provinces and territories for the address form, by country. Values are ISO 3166-2
 * subdivision codes without the country prefix (`NSW`, `CA`, `ON`, `MH`), which is what Stripe and
 * Stripe Tax expect; labels are the full names. Countries not listed here have a free-text field.
 *
 * Imported by client and server code, so keep it free of React and server-only code.
 */

type Subdivision = {
  code: string
  name: string
  /** India only: the GST state codes a GSTIN registered in this state starts with. */
  gst?: string[]
}

const AU: Subdivision[] = [
  { code: 'ACT', name: 'Australian Capital Territory' },
  { code: 'NSW', name: 'New South Wales' },
  { code: 'NT', name: 'Northern Territory' },
  { code: 'QLD', name: 'Queensland' },
  { code: 'SA', name: 'South Australia' },
  { code: 'TAS', name: 'Tasmania' },
  { code: 'VIC', name: 'Victoria' },
  { code: 'WA', name: 'Western Australia' },
]

const US: Subdivision[] = [
  { code: 'AL', name: 'Alabama' },
  { code: 'AK', name: 'Alaska' },
  { code: 'AZ', name: 'Arizona' },
  { code: 'AR', name: 'Arkansas' },
  { code: 'CA', name: 'California' },
  { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' },
  { code: 'DE', name: 'Delaware' },
  { code: 'DC', name: 'District of Columbia' },
  { code: 'FL', name: 'Florida' },
  { code: 'GA', name: 'Georgia' },
  { code: 'HI', name: 'Hawaii' },
  { code: 'ID', name: 'Idaho' },
  { code: 'IL', name: 'Illinois' },
  { code: 'IN', name: 'Indiana' },
  { code: 'IA', name: 'Iowa' },
  { code: 'KS', name: 'Kansas' },
  { code: 'KY', name: 'Kentucky' },
  { code: 'LA', name: 'Louisiana' },
  { code: 'ME', name: 'Maine' },
  { code: 'MD', name: 'Maryland' },
  { code: 'MA', name: 'Massachusetts' },
  { code: 'MI', name: 'Michigan' },
  { code: 'MN', name: 'Minnesota' },
  { code: 'MS', name: 'Mississippi' },
  { code: 'MO', name: 'Missouri' },
  { code: 'MT', name: 'Montana' },
  { code: 'NE', name: 'Nebraska' },
  { code: 'NV', name: 'Nevada' },
  { code: 'NH', name: 'New Hampshire' },
  { code: 'NJ', name: 'New Jersey' },
  { code: 'NM', name: 'New Mexico' },
  { code: 'NY', name: 'New York' },
  { code: 'NC', name: 'North Carolina' },
  { code: 'ND', name: 'North Dakota' },
  { code: 'OH', name: 'Ohio' },
  { code: 'OK', name: 'Oklahoma' },
  { code: 'OR', name: 'Oregon' },
  { code: 'PA', name: 'Pennsylvania' },
  { code: 'RI', name: 'Rhode Island' },
  { code: 'SC', name: 'South Carolina' },
  { code: 'SD', name: 'South Dakota' },
  { code: 'TN', name: 'Tennessee' },
  { code: 'TX', name: 'Texas' },
  { code: 'UT', name: 'Utah' },
  { code: 'VT', name: 'Vermont' },
  { code: 'VA', name: 'Virginia' },
  { code: 'WA', name: 'Washington' },
  { code: 'WV', name: 'West Virginia' },
  { code: 'WI', name: 'Wisconsin' },
  { code: 'WY', name: 'Wyoming' },
]

const CA: Subdivision[] = [
  { code: 'AB', name: 'Alberta' },
  { code: 'BC', name: 'British Columbia' },
  { code: 'MB', name: 'Manitoba' },
  { code: 'NB', name: 'New Brunswick' },
  { code: 'NL', name: 'Newfoundland and Labrador' },
  { code: 'NT', name: 'Northwest Territories' },
  { code: 'NS', name: 'Nova Scotia' },
  { code: 'NU', name: 'Nunavut' },
  { code: 'ON', name: 'Ontario' },
  { code: 'PE', name: 'Prince Edward Island' },
  { code: 'QC', name: 'Quebec' },
  { code: 'SK', name: 'Saskatchewan' },
  { code: 'YT', name: 'Yukon' },
]

/** States and union territories, with the ISO codes as revised in November 2023 (CG, OD, TS, UK). */
const IN: Subdivision[] = [
  { code: 'AN', name: 'Andaman and Nicobar Islands', gst: ['35'] },
  { code: 'AP', name: 'Andhra Pradesh', gst: ['37'] },
  { code: 'AR', name: 'Arunachal Pradesh', gst: ['12'] },
  { code: 'AS', name: 'Assam', gst: ['18'] },
  { code: 'BR', name: 'Bihar', gst: ['10'] },
  { code: 'CH', name: 'Chandigarh', gst: ['04'] },
  { code: 'CG', name: 'Chhattisgarh', gst: ['22'] },
  // Merged in 2020; GSTINs from the former Daman and Diu (25) are still in use.
  { code: 'DH', name: 'Dadra and Nagar Haveli and Daman and Diu', gst: ['26', '25'] },
  { code: 'DL', name: 'Delhi', gst: ['07'] },
  { code: 'GA', name: 'Goa', gst: ['30'] },
  { code: 'GJ', name: 'Gujarat', gst: ['24'] },
  { code: 'HR', name: 'Haryana', gst: ['06'] },
  { code: 'HP', name: 'Himachal Pradesh', gst: ['02'] },
  { code: 'JK', name: 'Jammu and Kashmir', gst: ['01'] },
  { code: 'JH', name: 'Jharkhand', gst: ['20'] },
  { code: 'KA', name: 'Karnataka', gst: ['29'] },
  { code: 'KL', name: 'Kerala', gst: ['32'] },
  { code: 'LA', name: 'Ladakh', gst: ['38'] },
  { code: 'LD', name: 'Lakshadweep', gst: ['31'] },
  { code: 'MP', name: 'Madhya Pradesh', gst: ['23'] },
  { code: 'MH', name: 'Maharashtra', gst: ['27'] },
  { code: 'MN', name: 'Manipur', gst: ['14'] },
  { code: 'ML', name: 'Meghalaya', gst: ['17'] },
  { code: 'MZ', name: 'Mizoram', gst: ['15'] },
  { code: 'NL', name: 'Nagaland', gst: ['13'] },
  { code: 'OD', name: 'Odisha', gst: ['21'] },
  { code: 'PY', name: 'Puducherry', gst: ['34'] },
  { code: 'PB', name: 'Punjab', gst: ['03'] },
  { code: 'RJ', name: 'Rajasthan', gst: ['08'] },
  { code: 'SK', name: 'Sikkim', gst: ['11'] },
  { code: 'TN', name: 'Tamil Nadu', gst: ['33'] },
  { code: 'TS', name: 'Telangana', gst: ['36'] },
  { code: 'TR', name: 'Tripura', gst: ['16'] },
  { code: 'UP', name: 'Uttar Pradesh', gst: ['09'] },
  { code: 'UK', name: 'Uttarakhand', gst: ['05'] },
  { code: 'WB', name: 'West Bengal', gst: ['19'] },
]

const subdivisions: Record<string, Subdivision[]> = { AU, US, CA, IN }

/** The country's states or provinces, or null when it has no list (free text, or none). */
export const subdivisionsFor = (country: string): Subdivision[] | null =>
  subdivisions[country] ?? null

export const findSubdivision = (country: string, code: string) =>
  subdivisionsFor(country)?.find((s) => s.code === code)
