import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';

process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'testproject';
process.env.NEXT_PUBLIC_SANITY_DATASET = 'test';

const host = 'https://jutionck.com';
const profile = {
  fullName: 'Author & Educator',
  email: 'private@example.org',
  jobTitle: 'Educator',
};
const post = {
  _id: 'example',
  title: 'Go & API <guide> ](bad)\n# Heading',
  slug: 'test-post',
  publishedAt: '2026-01-01T00:00:00Z',
  excerpt: 'A < B & C\u0001',
  mainImage: null,
  body: 'See [Kuriku](https://kuriku.my.id/)',
};

function schema(element: React.ReactElement) {
  const html = renderToStaticMarkup(element);
  return JSON.parse(
    html.slice(html.indexOf('>') + 1, html.lastIndexOf('</script>'))
  );
}

test('profile, projects and posts identify the same creator', async () => {
  const { ProfileStructuredData, WorkStructuredData, ArticleStructuredData } =
    await import('../components/structured-data');
  const page = schema(<ProfileStructuredData profile={profile} />);
  const work = schema(<WorkStructuredData />);
  const article = schema(
    <ArticleStructuredData post={post} profile={profile} />
  );
  assert.equal(page['@type'], 'ProfilePage');
  assert.equal(page.mainEntity['@id'], host + '/#person');
  assert.equal(article.author['@id'], page.mainEntity['@id']);
  assert.equal(article.author.url, page.url);
  assert.equal(article.publisher['@id'], page.mainEntity['@id']);
  assert.equal(work.itemListElement.length, 4);
  for (const { item } of work.itemListElement) {
    assert.equal(item.creator['@id'], article.author['@id']);
  }
  assert.equal(article.mentions.length, 1);
  assert.equal(article.mentions[0].name, 'Kuriku');
  assert.equal(
    schema(
      <ArticleStructuredData post={{ ...post, body: '' }} profile={profile} />
    ).mentions,
    undefined
  );
});

test('RSS and llms.txt escape CMS text and share published URLs', async (t) => {
  const { client } = await import('../sanity/lib/client');
  const { allPostsQuery } = await import('../sanity/lib/queries');
  const feed = await import('../app/rss.xml/route');
  const directory = await import('../app/llms.txt/route');
  t.mock.method(client, 'fetch', async (query: string) =>
    query === allPostsQuery ? [post] : profile
  );
  const rss = await feed.GET();
  const llms = await directory.GET();
  assert.match(rss.headers.get('content-type')!, /^application\/rss\+xml/);
  assert.match(llms.headers.get('content-type')!, /^text\/plain/);
  const xml = await rss.text();
  const md = await llms.text();
  assert.ok(xml.includes('Go &amp; API &lt;guide&gt;'));
  assert.ok(xml.includes('Thu, 01 Jan 2026 00:00:00 GMT'));
  assert.ok(xml.includes('<link>' + host + '/blog/test-post</link>'));
  assert.ok(md.includes('](' + host + '/blog/test-post)'));
  assert.ok(md.includes('\\](bad) # Heading](' + host + '/blog/test-post)'));
  assert.ok(!md.includes('\n# Heading'));
  for (const data of [xml, md]) {
    assert.ok(!data.includes(profile.email));
    assert.ok(!data.includes(post.body));
    assert.ok(!data.includes('\u0001'));
  }
});

test('empty public data still produces valid discovery documents', async (t) => {
  const { client } = await import('../sanity/lib/client');
  const { allPostsQuery } = await import('../sanity/lib/queries');
  t.mock.method(client, 'fetch', async (query: string) =>
    query === allPostsQuery ? [] : null
  );
  const feed = await import('../app/rss.xml/route');
  const directory = await import('../app/llms.txt/route');
  assert.doesNotMatch(await (await feed.GET()).text(), /<item>|undefined|null/);
  assert.match(await (await directory.GET()).text(), /^# jutionck\.com/);
});
