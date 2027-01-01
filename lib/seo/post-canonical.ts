/**
 * The one address of a post that search engines should keep. Used by the sitemap, /posts and /blog, so they all agree.
 * Product posts exist once per country (?country=pk); comparisons and restaurants have a single page.
 */
export function postCanonicalPath(slug: string, singlePage: boolean, country = 'pk'): string {
  return singlePage ? `/posts/${slug}` : `/posts/${slug}?country=${country.toLowerCase()}`
}
