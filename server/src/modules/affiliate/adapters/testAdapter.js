export const testAdapter = {
  slug: 'test-provider',

  // Does this adapter handle links to this website?
  supportsUrl(url) {
    const host = new URL(url).hostname.replace(/^www\./, '')
    return host === 'example.com'
  },

  // Turn a product URL into this provider's tracking URL.
  buildLink({ url, code }) {
    const link = new URL(url)
    link.searchParams.set('ref', 'baby-test')
    link.searchParams.set('subid', code)
    return link.toString()
  },
}
