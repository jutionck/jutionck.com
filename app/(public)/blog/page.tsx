import { ArchiveStructuredData } from '@/components/structured-data';
import { articleLanguage } from '@/lib/article-language';
import { redirect } from 'next/navigation';
import type { ResolvingMetadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react';
import { PostMeta, Tags } from '@/components/blog/post-meta';
import { getPosts, getHomepage } from '@/sanity/lib/content';
import { postImageUrl } from '@/sanity/lib/image';
import { CATEGORIES, categoryLabel } from '@/lib/categories';

const POSTS_PER_PAGE = 6;

function buildBlogHref({
  category,
  page,
  query,
  extras,
}: {
  category?: string;
  page?: number;
  query?: string;
  extras?: Record<string, QueryValue>;
}) {
  const search = new URLSearchParams();
  if (category) search.set('category', category);
  if (query) search.set('q', query);
  if (page && page > 1) search.set('page', String(page));
  // Only redirects pass extras. Canonicals and navigation stay clean.
  if (extras) {
    for (const [key, value] of Object.entries(extras)) {
      if (['category', 'q', 'page'].includes(key) || value === undefined) continue;
      for (const item of Array.isArray(value) ? value : [value]) {
        search.append(key, item);
      }
    }
  }
  const qs = search.toString();
  return qs ? `/blog?${qs}` : '/blog';
}

type QueryValue = string | string[] | undefined;

function firstValue(value: QueryValue) {
  return Array.isArray(value) ? value[0] : value;
}

type BlogProps = { searchParams: Promise<Record<string, QueryValue>> };

function blogFilters(params: Record<string, QueryValue>) {
  const category = firstValue(params.category);
  const activeCategory =
    category && CATEGORIES.some((c) => c.value === category)
      ? category
      : undefined;
  const activeSearch = firstValue(params.q)?.trim() || undefined;
  const parsedPage = Number.parseInt(firstValue(params.page) ?? '1', 10);
  const requestedPage = Number.isSafeInteger(parsedPage) && parsedPage > 1
    ? parsedPage
    : 1;

  return { activeCategory, activeSearch, requestedPage };
}

function pageCount(count: number) {
  return Math.max(1, Math.ceil(count / POSTS_PER_PAGE));
}

export async function generateMetadata(
  props: BlogProps,
  parent: ResolvingMetadata
) {
  const { activeCategory, activeSearch, requestedPage } = blogFilters(
    await props.searchParams
  );
  const posts =
    !activeSearch && requestedPage > 1
      ? await getPosts(activeCategory, activeSearch)
      : undefined;
  const page = posts ? Math.min(requestedPage, pageCount(posts.length)) : 1;
  const title = activeCategory ? categoryLabel(activeCategory) : 'Writing';
  const path = buildBlogHref({
    category: activeCategory,
    page,
  });
  const metadata = await pageMetadata(
    path,
    `${title}${page > 1 ? ' · Page ' + page : ''} — Jution Candra Kirana`,
    'Articles by Jution Candra Kirana on software engineering, web development, cloud infrastructure, and teaching.',
    parent
  );
  return activeSearch || activeCategory
    ? { ...metadata, robots: { index: false, follow: true } }
    : metadata;
}

export default async function BlogPage({ searchParams }: BlogProps) {
  const params = await searchParams;
  const { activeCategory, activeSearch, requestedPage } = blogFilters(params);
  const [posts, homepage] = await Promise.all([
    getPosts(activeCategory, activeSearch),
    getHomepage(),
  ]);

  const totalPages = pageCount(posts.length);
  const currentPage = Math.min(requestedPage, totalPages);
  // Search results can change. Keep valid search page numbers in the URL.
  const page = activeSearch ? requestedPage : currentPage;
  if (
    params.category !== activeCategory ||
    params.q !== activeSearch ||
    params.page !== (page > 1 ? String(page) : undefined)
  ) {
    redirect(
      buildBlogHref({
        category: activeCategory,
        query: activeSearch,
        page,
        extras: params,
      })
    );
  }
  const paginatedPosts = posts.slice(
    (currentPage - 1) * POSTS_PER_PAGE,
    currentPage * POSTS_PER_PAGE
  );

  const pageHref = (page: number) =>
    buildBlogHref({ category: activeCategory, query: activeSearch, page });

  return (
    <>
      {!activeSearch && paginatedPosts.length > 0 && (
        <ArchiveStructuredData
          path={pageHref(currentPage)}
          name={
            activeCategory
              ? categoryLabel(activeCategory)
              : homepage?.blogIndexTitle || 'Writing'
          }
          posts={paginatedPosts}
        />
      )}
      <header className='archive-intro'>
        <span>{homepage?.blogIndexBadgeText || 'Technical Articles'}</span>
        <h1>{homepage?.blogIndexTitle || 'Writing'}</h1>
        <p>
          {homepage?.blogIndexDescription ||
            'Notes on web development, software architecture, and teaching.'}
        </p>
      </header>

      <form key={activeSearch ?? ''} action='/blog' method='GET' role='search'>
        {activeCategory && (
          <input type='hidden' name='category' value={activeCategory} />
        )}
        <button aria-label='Search articles'>
          <Search size={20} />
        </button>
        <input
          name='q'
          aria-label='Search articles'
          defaultValue={activeSearch ?? ''}
          placeholder='Search articles…'
        />
        {activeSearch && (
          <Link
            href={buildBlogHref({ category: activeCategory })}
            aria-label='Clear search'
          >
            <X size={18} />
          </Link>
        )}
      </form>
      <nav aria-label='Categories' className='categories'>
        {[{ value: undefined, label: 'All' }, ...CATEGORIES].map(
          ({ value, label }) => (
            <Link
              key={label}
              href={buildBlogHref({ category: value, query: activeSearch })}
              aria-current={activeCategory === value ? 'true' : undefined}
            >
              {label}
            </Link>
          )
        )}
      </nav>

      {paginatedPosts.length === 0 && (
        <div className='empty-results'>
          <p>
            No articles found{activeSearch ? ` for “${activeSearch}”` : ''}
            {activeCategory ? ` in “${categoryLabel(activeCategory)}”` : ''}.
          </p>
          <Link href='/blog'>
            View all articles <ArrowRight size={17} />
          </Link>
        </div>
      )}
      {paginatedPosts.map((post) => (
        <article key={post.slug} className='archive-row'>
          <div>
            <PostMeta post={post} category={categoryLabel(post.category)} />
            <h2 lang={articleLanguage(post.slug)}>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p lang={articleLanguage(post.slug)}>{post.excerpt}</p>
            <Tags tags={post.tags?.slice(0, 3)} />
          </div>
          {post.mainImage?.asset && (
            <Image
              src={postImageUrl(post.mainImage, 640)}
              alt=''
              width={192}
              height={108}
              sizes='(max-width:600px) 96px, 192px'
            />
          )}
        </article>
      ))}

      {totalPages > 1 && (
        <nav aria-label='Blog pagination' className='pagination'>
          {currentPage > 1 ? (
            <Link href={pageHref(currentPage - 1)}>
              <ArrowLeft size={16} />
              Prev
            </Link>
          ) : (
            <span>Prev</span>
          )}
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <Link
              key={page}
              aria-label={`Page ${page}`}
              aria-current={page === currentPage ? 'page' : undefined}
              href={pageHref(page)}
            >
              {page}
            </Link>
          ))}
          {currentPage < totalPages ? (
            <Link href={pageHref(currentPage + 1)}>
              Next
              <ArrowRight size={16} />
            </Link>
          ) : (
            <span>Next</span>
          )}
        </nav>
      )}
    </>
  );
}
