import { notFound } from 'next/navigation'

/** Unknown paths render the 404 inside the site chrome (header and footer). */
export default function Missing() {
  notFound()
}
