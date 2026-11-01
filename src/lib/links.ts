/** Sign-in links open the T-Sign app in a new tab, keeping the website open. */
export const newTab = { target: '_blank', rel: 'noopener noreferrer' } as const

/** CMS menu links that go to the app (`/sign-in` redirects there) also open in a new tab. */
export const linkTarget = (href: string) => (href.split(/[?#]/)[0] === '/sign-in' ? newTab : {})
