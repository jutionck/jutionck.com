import { products } from '@/lib/products';
import {
  articleUrl,
  feedUrl,
  profileUrl,
  siteHost,
  siteUrl,
} from '@/lib/site.mjs';
import { getPosts, getProfile } from '@/sanity/lib/content';

export const dynamic = 'force-static';

// Keep CMS text on one line and prevent it from creating extra Markdown links.
function plain(text: string) {
  return text
    .replace(/[\p{Cc}\s]+/gu, ' ')
    .trim()
    .replace(/[\\[\]<>`*_]/g, '\\$&');
}

export async function GET() {
  const [posts, profile] = await Promise.all([getPosts(), getProfile()]);
  const lines = [
    `# ${plain(profile?.fullName || siteHost)}`,
    '',
    `> ${plain(profile?.description || profile?.jobTitle || siteHost)}`,
    '',
    '## Profile',
    '',
    `- [Home](${siteUrl}/)`,
    `- [About](${profileUrl})`,
    `- [Contact](${siteUrl}/contact)`,
    '',
    '## Writing',
    '',
    `- [Blog](${siteUrl}/blog)`,
    `- [RSS](${feedUrl})`,
    ...posts.map(
      (post) =>
        `- [${plain(post.title)}](${articleUrl(post.slug)}): ${plain(post.excerpt || '')}`
    ),
    '',
    '## Projects',
    '',
    ...products.map(
      ({ name, url, description }) => `- [${name}](${url}): ${description}`
    ),
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
