export const siteUrl = 'https://jutionck.com';
export const siteHost = new URL(siteUrl).hostname;

/** @param {string} slug */
export function articleUrl(slug) {
  return `${siteUrl}/blog/${encodeURIComponent(slug)}`;
}
