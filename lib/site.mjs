// The legacy siteUrl in Sanity predates the domain migration.
export const siteUrl = 'https://jutionck.com';

/** @param {string} slug */
export function articleUrl(slug) {
  return `${siteUrl}/blog/${encodeURIComponent(slug)}`;
}
