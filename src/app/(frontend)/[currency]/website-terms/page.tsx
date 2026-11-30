import { legalPage } from '@/components/LegalPage'

export const revalidate = 60

const page = legalPage('website-terms')

export const generateMetadata = page.generateMetadata
export default page.Page
