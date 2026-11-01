import { visible } from '@/fields/hidden'
import { getHeader, getHiddenPaths, getIndustries, linksToHidden } from '@/lib/payload'
import { site } from '@/lib/site'

import { HeaderNav } from './HeaderNav'

export async function Header() {
  const [header, industries, hiddenPaths] = await Promise.all([
    getHeader(),
    getIndustries(),
    getHiddenPaths(),
  ])
  const links = visible(header.navLinks)
    .filter((link) => !linksToHidden(link.href, hiddenPaths))
    .map(({ label, href }) => ({ label, href }))
  const menu = industries
    .filter((i) => i.slug)
    .map(({ name, slug, icon }) => ({ name, slug: slug!, icon }))

  return <HeaderNav links={links} loginUrl={site.appUrl} industries={menu} />
}
