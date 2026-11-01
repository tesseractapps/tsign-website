import { productPage } from '@/components/ProductPage'

export const revalidate = 60

const page = productPage('electronic-signatures')

export const generateMetadata = page.generateMetadata
export default page.Page
