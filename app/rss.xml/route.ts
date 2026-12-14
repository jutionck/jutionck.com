import { articleUrl, feedUrl, siteHost, siteUrl } from '@/lib/site.mjs';
import { getPosts, getProfile } from '@/sanity/lib/content';

export const dynamic = 'force-static';

// Include only valid XML 1.0 characters, even for text pasted into Studio.
function xml(text: string) {
  return text
    .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export async function GET() {
  const [posts, profile] = await Promise.all([getPosts(), getProfile()]);
  const items = posts.map((post) => {
    const link = xml(articleUrl(post.slug));
    const date = new Date(post.publishedAt);
    return `<item>
      <title>${xml(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${xml(post.excerpt || post.title)}</description>
      ${Number.isFinite(date.getTime()) ? `<pubDate>${date.toUTCString()}</pubDate>` : ''}
    </item>`;
  });
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(profile?.fullName || siteHost)} — Blog</title>
    <link>${siteUrl}/blog</link>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>
    <description>Articles on software engineering, product development and teaching.</description>
    ${items.join('\n    ')}
  </channel>
</rss>`;
  return new Response(feed, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
