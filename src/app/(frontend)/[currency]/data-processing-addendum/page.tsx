import { legalPage } from '@/components/LegalPage'

export const revalidate = 60

const page = legalPage('data-processing-addendum')

export const generateMetadata = page.generateMetadata
export default page.Page
