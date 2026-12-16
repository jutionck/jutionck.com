import { articleLanguage } from '@/lib/article-language';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getLatestPosts } from '@/sanity/lib/content';

const formatDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export default async function LatestPosts() {
  const posts = await getLatestPosts();

  return (
    <section id='writing'>
      <h2>Latest writing</h2>
      <ul>
        {posts.map(({ slug, title, publishedAt, readTime }) => (
          <li key={slug}>
            <Link href={`/blog/${slug}`}>
              <strong lang={articleLanguage(slug)}>{title}</strong>
              <span>
                {Number.isFinite(Date.parse(publishedAt)) && (
                  <time dateTime={publishedAt}>
                    {formatDate.format(new Date(publishedAt))}
                  </time>
                )}
                {readTime && <small>{readTime}</small>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href='/blog'>
        View all articles <ArrowRight />
      </Link>
    </section>
  );
}
