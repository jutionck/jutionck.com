import { Geist_Mono } from 'next/font/google';
import { notFound } from 'next/navigation';
import { contextualLinks } from '@/lib/contextual-links';
import { articleLanguage } from '@/lib/article-language';
import { articleUrl } from '@/lib/site.mjs';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import 'highlight.js/styles/github-dark.css';
import type { Metadata, ResolvingMetadata } from 'next';
import { articleMetadata } from '@/lib/metadata';
import {
  getPost,
  getPostSlugs,
  getPosts,
  getProfile,
  getRelatedPosts,
} from '@/sanity/lib/content';
import { postImageUrl, urlFor } from '@/sanity/lib/image';
import { PostMeta, Tags } from '@/components/blog/post-meta';
import {
  ArticleBreadcrumbs,
  ArticleStructuredData,
} from '@/components/structured-data';
import CodeBlock from '@/components/blog/code-block';
import ReadingProgress from '@/components/blog/reading-progress';
import RelatedPosts from '@/components/blog/related-posts';
import ShareButtons from '@/components/blog/share-buttons';
import TableOfContents, {
  type Heading,
} from '@/components/blog/table-of-contents';
import { extractReactText, uniqueSlug } from '@/lib/react-text';

const mono = Geist_Mono({
  subsets: ['latin'],
  variable: '--article-mono',
  preload: false,
});

function extractHeadings(
  markdown: string,
  seen: Map<string, number>
): Heading[] {
  const headings: Heading[] = [];
  for (const line of markdown.split('\n')) {
    const match = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const text = match[2].replace(/[*_`]/g, '').trim();
    headings.push({ id: uniqueSlug(text, seen), text, level });
  }
  return headings;
}

export function generateStaticParams() {
  return getPostSlugs();
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  return articleMetadata(post, (await parent).openGraph?.siteName ?? undefined);
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) notFound();

  const thumbnailUrl = postImageUrl(post.mainImage, 1600);
  // Some posts repeat the page title as the first Markdown heading.
  const body = (post.body ?? '').replace(/^\s*#\s+([^\n]+)\n?/, (line, text) =>
    text.trim() === post.title.trim() ? '' : line
  );
  const headings = extractHeadings(body, new Map());
  // Separate counter (but same left-to-right traversal order as extractHeadings
  // above) so rendered heading anchors line up with the TOC's generated IDs.
  const headingIdSeen = new Map<string, number>();
  const postUrl = articleUrl(post.slug);

  const [profile, relatedPosts, archive] = await Promise.all([
    getProfile(),
    getRelatedPosts(post),
    getPosts(),
  ]);

  return (
    <>
      <ArticleStructuredData post={post} profile={profile} />
      <ArticleBreadcrumbs post={post} />
      <ReadingProgress targetId='article-content' />

      <Link className='all-writing' href='/blog'>
        <ArrowLeft size={17} />
        All articles
      </Link>
      <article id='article-content' lang={articleLanguage(post.slug)}>
        <header className='article-intro'>
          <PostMeta post={post} />
          <h1>{post.title}</h1>
          <div className='byline'>
            {profile && (
              <Link href='/about'>
                {profile.avatar?.asset && (
                  <Image
                    src={urlFor(profile.avatar).width(80).height(80).url()}
                    alt=''
                    width={40}
                    height={40}
                  />
                )}
                <span>
                  {profile.fullName}
                  <small>{profile.jobTitle}</small>
                </span>
              </Link>
            )}
            <ShareButtons url={postUrl} title={post.title} />
          </div>
          {post.mainImage?.asset && (
            <Image
              className='cover'
              src={thumbnailUrl}
              alt={post.title}
              width={780}
              height={439}
              sizes='(max-width:828px) 100vw, 780px'
              preload
            />
          )}
        </header>
        <div className='reading-layout'>
          {headings.length > 0 && (
            <aside>
              <TableOfContents headings={headings} />
            </aside>
          )}
          <div className={`article-body ${mono.variable}`}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[
                rehypeRaw,
                rehypeSanitize,
                contextualLinks(slug, archive),
                rehypeHighlight,
              ]}
              components={{
                h1: ({ children }) => <h2>{children}</h2>,
                h2: ({ children }) => (
                  <h2
                    id={uniqueSlug(extractReactText(children), headingIdSeen)}
                  >
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3
                    id={uniqueSlug(extractReactText(children), headingIdSeen)}
                  >
                    {children}
                  </h3>
                ),
                pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
                // Empty corner cells in Markdown comparison tables are not headers.
                th: ({ children, style }) =>
                  extractReactText(children).trim() ? (
                    <th scope='col' style={style}>{children}</th>
                  ) : (
                    <td style={style}>{children}</td>
                  ),
                table: ({ children }) => (
                  <div
                    className='table-wrap'
                    tabIndex={0}
                    role='group'
                    aria-label='Scrollable table'
                  >
                    <table>{children}</table>
                  </div>
                ),
              }}
            >
              {body}
            </ReactMarkdown>
          </div>
        </div>
        <Tags tags={post.tags} />
      </article>
      <RelatedPosts posts={relatedPosts} />
      <Link className='all-writing' href='/blog'>
        <ArrowLeft size={17} />
        Back to all articles
      </Link>
    </>
  );
}
