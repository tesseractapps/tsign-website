import { legalPage } from '@/components/LegalPage'

export const revalidate = 60

const page = legalPage('electronic-signature-disclosure')

export const generateMetadata = page.generateMetadata
export default page.Page
