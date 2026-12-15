import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';

process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'testproject';
process.env.NEXT_PUBLIC_SANITY_DATASET = 'test';

test('minimal profile renders safe JSON-LD without optional details', async (t) => {
  const { client } = await import('../sanity/lib/client');
  const { profileQuery } = await import('../sanity/lib/queries');
  const { default: StructuredData } =
    await import('../components/structured-data');
  const profile = {
    fullName: 'Name </script>',
    jobTitle: 'Educator',
    email: 'example@example.org',
  };
  t.mock.method(client, 'fetch', async (query: string) =>
    query === profileQuery ? profile : []
  );
  const html = renderToStaticMarkup(await StructuredData());
  const scripts = [...html.matchAll(/<script[^>]*>(.*?)<\/script>/g)];
  assert.equal(scripts.length, 2);
  const [person, website] = scripts.map((match) => JSON.parse(match[1]));
  assert.equal(person.name, profile.fullName);
  assert.equal(person.url, 'https://jutionck.com/about');
  assert.equal(person.alumniOf, undefined);
  assert.equal(website.name, 'jutionck.com');
  assert.equal(
    website.potentialAction.target,
    'https://jutionck.com/blog?q={search_term_string}'
  );
});

test('blog accepts repeated parameters and posts without tags or images', async (t) => {
  const { client } = await import('../sanity/lib/client');
  const { allPostsQuery, latestPostsQuery } =
    await import('../sanity/lib/queries');
  const { default: Blog } = await import('../app/(public)/blog/page');
  const { default: LatestPosts } = await import('../components/latest-posts');
  const post = {
    title: 'Example',
    slug: 'example',
    publishedAt: '2026-01-01',
    category: 'backend',
    tags: null,
    mainImage: null,
  };
  t.mock.method(client, 'fetch', async (query: string, params: object) => {
    if (query === allPostsQuery) {
      assert.deepEqual(params, { category: 'backend', search: 'Go' });
      return [post];
    }
    return query === latestPostsQuery ? [post] : null;
  });
  const searchParams = Promise.resolve({
    q: [' Go ', 'React'],
    category: ['backend', 'frontend'],
    page: ['1', '2'],
  });
  await assert.rejects(Blog({ searchParams }), {
    digest: 'NEXT_REDIRECT;replace;/blog?category=backend&q=Go;307;',
  });
  const archive = await Blog({
    searchParams: Promise.resolve({ category: 'backend', q: 'Go' }),
  });
  assert.match(renderToStaticMarkup(archive), /href="\/blog\/example"/);
  const writing = renderToStaticMarkup(await LatestPosts());
  assert.match(writing, /href="\/blog\/example"/);
  assert.match(writing, /href="\/blog"/);
  assert.doesNotMatch(writing, /Invalid Date|undefined/);
});

test('sitemap and robots use the public origin and article update date', async (t) => {
  const { client } = await import('../sanity/lib/client');
  const { default: sitemap } = await import('../app/sitemap');
  const { default: robots } = await import('../app/robots');
  const post = { slug: 'example', _updatedAt: '2026-09-01T00:00:00Z' };
  t.mock.method(client, 'fetch', async () => [post]);
  const pages = await sitemap();
  assert.ok(
    pages.every(({ url }) => new URL(url).origin === 'https://jutionck.com')
  );
  const article = pages.find(
    ({ url }) => url === 'https://jutionck.com/blog/example'
  );
  assert.deepEqual(article?.lastModified, new Date(post._updatedAt));
  assert.equal(robots().sitemap, 'https://jutionck.com/sitemap.xml');
});

test('shared reads preserve webhook tags, slug parameters and the one-hour cache', async (t) => {
  const { client } = await import('../sanity/lib/client');
  const { getHomepage, getProfile, getSiteSettings, getPost, getRelatedPosts } =
    await import('../sanity/lib/content');
  const queries = await import('../sanity/lib/queries');
  const fetch = t.mock.method(client, 'fetch', async (query: string) =>
    query === queries.allPostsQuery ? [] : null
  );

  await getProfile();
  await getSiteSettings();
  await getHomepage();
  await getPost('example');
  await getRelatedPosts({
    _id: 'example', slug: 'example', title: 'Example', excerpt: '',
    publishedAt: '2026-01-01', mainImage: null, body: '',
  });

  const options = (...tags: string[]) => ({ next: { tags, revalidate: 3600 } });
  assert.deepEqual(
    fetch.mock.calls.map((call) => call.arguments),
    [
      [queries.profileQuery, {}, options('profile')],
      [queries.siteSettingsQuery, {}, options('siteSettings')],
      [queries.homepageQuery, {}, options('homepage')],
      [
        queries.postBySlugQuery,
        { slug: 'example' },
        options('post', 'post:example'),
      ],
      [queries.allPostsQuery, { category: '', search: '' }, options('post')],
    ]
  );
});

test('metadata uses site defaults and article overrides without requiring an image', async () => {
  const { articleMetadata, siteMetadata } = await import('../lib/metadata');
  const defaults = siteMetadata(null, null);
  assert.ok(defaults.metadataBase instanceof URL);
  assert.equal(defaults.metadataBase.origin, 'https://jutionck.com');
  assert.equal(defaults.creator, 'Jution Candra Kirana');

  const post = {
    _id: 'example',
    slug: 'example',
    title: 'Title',
    excerpt: 'Excerpt',
    publishedAt: '2026-01-01',
    mainImage: null,
    body: 'Example',
  };
  const fallback = articleMetadata(post);
  assert.equal(fallback.title, post.title);
  assert.equal(fallback.description, post.excerpt);
  assert.deepEqual(fallback.twitter?.images, ['https://jutionck.com/social.png']);
  assert.deepEqual(fallback.openGraph?.images, [
    { url: 'https://jutionck.com/social.png', width: 1200, height: 630, alt: post.title },
  ]);

  const article = articleMetadata({
    ...post,
    seoTitle: 'Custom title',
    seoDescription: 'Custom description',
  });
  assert.equal(article.title, 'Custom title');
  assert.equal(article.openGraph?.title, article.title);
  assert.equal(article.twitter?.description, 'Custom description');
  assert.equal(
    article.alternates?.canonical,
    'https://jutionck.com/blog/example'
  );
  assert.equal(article.openGraph?.url, article.alternates?.canonical);
});

test('archive preserves search and category across pages and offers reset on no matches', async (t) => {
  const { client } = await import('../sanity/lib/client');
  const { allPostsQuery } = await import('../sanity/lib/queries');
  const { default: Blog } = await import('../app/(public)/blog/page');
  const posts = Array.from({ length: 7 }, (_, i) => ({
    title: `Post ${i}`,
    slug: `post-${i}`,
    category: 'backend',
    publishedAt: '2026-01-01',
  }));
  t.mock.method(client, 'fetch', async (query: string) =>
    query === allPostsQuery ? posts : null
  );
  const render = async () =>
    renderToStaticMarkup(
      await Blog({
        searchParams: Promise.resolve({
          category: 'backend',
          q: 'Go & APIs',
          page: '2',
        }),
      })
    );
  const html = await render();
  assert.match(html, /href="\/blog\/post-6"/);
  assert.doesNotMatch(html, /href="\/blog\/post-5"/);
  assert.ok(html.includes('href="/blog?category=backend&amp;q=Go+%26+APIs"'));
  assert.ok(html.includes('href="/blog?category=frontend&amp;q=Go+%26+APIs"'));
  assert.ok(html.includes('href="/blog?category=backend"'));
  posts.length = 0;
  const empty = await render();
  assert.match(empty, /No articles found/);
  assert.match(empty, /View all articles/);
  assert.doesNotMatch(empty, /Blog pagination/);
});

test('article structured data escapes CMS text and shares the canonical URL', async () => {
  const { ArticleStructuredData } =
    await import('../components/structured-data');
  const post = {
    _id: 'p',
    slug: 'example',
    title: 'Title </script><script>',
    excerpt: 'A & B',
    publishedAt: '2026-01-01',
    _updatedAt: '2026-02-01',
    mainImage: null,
    body: '',
  };
  const html = renderToStaticMarkup(
    <ArticleStructuredData post={post} profile={null} />
  );
  assert.equal(html.match(/<script/g)?.length, 1);
  const data = JSON.parse(
    html.slice(html.indexOf('>') + 1, html.lastIndexOf('</script>'))
  );
  assert.equal(data.headline, post.title);
  assert.equal(data.dateModified, post._updatedAt);
  assert.equal(data.mainEntityOfPage, 'https://jutionck.com/blog/example');
  assert.equal(data.image, undefined);
  assert.equal(data.inLanguage, 'en');
});

test('archive canonical follows the displayed page and excludes search queries', async (t) => {
  const { client } = await import('../sanity/lib/client');
  const { generateMetadata } = await import('../app/(public)/blog/page');
  t.mock.method(client, 'fetch', async () => Array(7).fill({}));
  const parent = Promise.resolve({}) as import('next').ResolvingMetadata;
  const meta = await generateMetadata(
    { searchParams: Promise.resolve({ category: 'backend', page: '999' }) },
    parent
  );
  assert.equal(
    meta.alternates?.canonical,
    'https://jutionck.com/blog?category=backend&page=2'
  );
  assert.match(String(meta.title), /Backend.*Page 2/);
  assert.deepEqual(meta.robots, { index: false, follow: true });
  for (const page of ['1', '2']) {
    const archive = await generateMetadata(
      { searchParams: Promise.resolve({ page, utm_source: 'newsletter' }) },
      parent
    );
    assert.equal(archive.robots, undefined);
    assert.equal(archive.alternates?.canonical,
      'https://jutionck.com/blog' + (page === '2' ? '?page=2' : ''));
  }
  const search = await generateMetadata(
    { searchParams: Promise.resolve({ q: 'Go', page: '2' }) },
    parent
  );
  assert.equal(search.alternates?.canonical, 'https://jutionck.com/blog');
  assert.deepEqual(search.robots, { index: false, follow: true });
});

test('Indonesian writing uses consistent language and PNG card metadata', async () => {
  const { articleMetadata } = await import('../lib/metadata');
  const { ArticleStructuredData } = await import('../components/structured-data');
  const post = {
    _id: 'id',
    slug: 'mengapa-saya-mulai-serius-membangun-blog-pribadi',
    title: 'Blog pribadi',
    excerpt: 'Tulisan',
    publishedAt: '2026-01-01',
    body: 'Isi',
    mainImage: {
      _type: 'image',
      asset: { _type: 'reference', _ref: 'image-abc123-1600x900-svg' },
    },
  };
  const meta = articleMetadata(post);
  assert.equal(meta.openGraph?.locale, 'id_ID');
  assert.equal(meta.openGraph?.siteName, 'jutionck.com');
  const preview = new URL(String(meta.twitter?.images));
  assert.equal(preview.searchParams.get('fm'), 'png');
  assert.equal(preview.searchParams.get('w'), '1200');
  assert.equal(preview.searchParams.get('h'), '630');
  assert.match(
    renderToStaticMarkup(<ArticleStructuredData post={post} profile={null} />),
    /"inLanguage":"id"/
  );
});

test('empty and populated categories both use noindex and follow', async (t) => {
  const { client } = await import('../sanity/lib/client');
  const { generateMetadata } = await import('../app/(public)/blog/page');
  const posts: object[] = [];
  t.mock.method(client, 'fetch', async () => posts);
  const parent = Promise.resolve({}) as import('next').ResolvingMetadata;
  const props = { searchParams: Promise.resolve({ category: 'backend' }) };
  assert.deepEqual((await generateMetadata(props, parent)).robots, {
    index: false,
    follow: true,
  });
  posts.push({});
  const meta = await generateMetadata(props, parent);
  assert.deepEqual(meta.robots, { index: false, follow: true });
  assert.equal(meta.alternates?.canonical, 'https://jutionck.com/blog?category=backend');
});

test('archive normalizes duplicate URLs and preserves tracking on redirects', async (t) => {
  const { client } = await import('../sanity/lib/client');
  const { default: Blog } = await import('../app/(public)/blog/page');
  t.mock.method(client, 'fetch', async () => Array(7).fill({}));
  const cases: [Record<string, string | string[]>, string][] = [
    [{ page: '1' }, '/blog'],
    [{ page: '0', category: 'invalid', q: ' ' }, '/blog'],
    [{ page: '02' }, '/blog?page=2'],
    [{ page: '2foo' }, '/blog?page=2'],
    [{ page: ['1', '2'], utm_source: 'a & b' }, '/blog?utm_source=a+%26+b'],
    [{ category: 'backend', page: '99', tag: ['a', 'b'] },
      '/blog?category=backend&page=2&tag=a&tag=b'],
    [{ category: 'backend', q: ' Go & APIs ', page: '01' },
      '/blog?category=backend&q=Go+%26+APIs'],
  ];
  for (const [params, target] of cases) {
    await assert.rejects(Blog({ searchParams: Promise.resolve(params) }), {
      digest: `NEXT_REDIRECT;replace;${target};307;`,
    });
    const normalized = Object.fromEntries(new URL(target, 'https://jutionck.com').searchParams);
    await Blog({ searchParams: Promise.resolve(normalized) });
  }
});

test('out-of-range archive redirects temporarily and keeps the category', async (t) => {
  const { client } = await import('../sanity/lib/client');
  const { default: Blog } = await import('../app/(public)/blog/page');
  t.mock.method(client, 'fetch', async () => Array(7).fill({}));
  await assert.rejects(
    Blog({ searchParams: Promise.resolve({ category: 'backend', page: '99' }) }),
    { digest: 'NEXT_REDIRECT;replace;/blog?category=backend&page=2;307;' }
  );
});

test('search and AI crawlers receive head metadata without losing preview bots', async () => {
  const { default: config } = await import('../next.config.mjs');
  const { default: robots } = await import('../app/robots');
  assert.deepEqual(robots().rules, [
    {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/private/', '/studio'],
    },
  ]);
  for (const agent of [
    'ChatGPT-User',
    'OAI-SearchBot',
    'Claude-SearchBot',
    'PerplexityBot',
    'bingbot',
    'Twitterbot',
    'Slackbot',
  ]) {
    assert.ok(config.htmlLimitedBots?.test(agent), agent);
  }
  assert.equal(config.htmlLimitedBots?.test('Mozilla/5.0'), false);
});
