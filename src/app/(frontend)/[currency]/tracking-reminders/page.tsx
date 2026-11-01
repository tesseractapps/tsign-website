import { productPage } from '@/components/ProductPage'

export const revalidate = 60

const page = productPage('tracking-reminders')

export const generateMetadata = page.generateMetadata
export default page.Page
