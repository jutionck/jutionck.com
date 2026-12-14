export const siteUrl = 'https://jutionck.com';
export const feedUrl = `${siteUrl}/rss.xml`;
export const profileUrl = `${siteUrl}/about`;
export const siteHost = new URL(siteUrl).hostname;

/** @param {string} slug */
export function articleUrl(slug) {
  return `${siteUrl}/blog/${encodeURIComponent(slug)}`;
}
