import { articleLanguage } from '@/lib/article-language';
import { products } from '@/lib/products';
import type { Post, PostSummary, Profile } from '@/sanity/lib/types';
import { urlFor } from '@/sanity/lib/image';
import { articleUrl, profileUrl, siteHost, siteUrl } from '@/lib/site.mjs';
import {
  getProfile,
  getSiteSettings,
  getSkillNames,
} from '@/sanity/lib/content';

const person = { '@id': `${siteUrl}/#person` };
const website = { '@id': `${siteUrl}/#website` };

function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify({ '@context': 'https://schema.org', ...data });
  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, '\\u003c') }}
    />
  );
}

export default async function StructuredData() {
  const [profile, skills, settings] = await Promise.all([
    getProfile(),
    getSkillNames(),
    getSiteSettings(),
  ]);

  if (!profile) return null;

  const sameAs = (profile.socialLinks ?? [])
    .filter((s) => s.platform === 'github' || s.platform === 'linkedin')
    .map((s) => s.url);

  const personSchema = {
    '@type': 'Person',
    ...person,
    name: profile.fullName,
    alternateName: profile.alternateNames,
    url: profileUrl,
    mainEntityOfPage: profileUrl,
    image: profile.avatar?.asset
      ? urlFor(profile.avatar).width(480).height(480).url()
      : undefined,
    sameAs,
    jobTitle: profile.jobTitle,
    worksFor: profile.employers?.map((employer) => ({
      '@type': 'Organization',
      name: employer.name,
      address: {
        '@type': 'PostalAddress',
        addressCountry: employer.country,
      },
    })),
    alumniOf: profile.alumniOf?.name && {
      '@type': 'EducationalOrganization',
      name: profile.alumniOf.name,
      address: {
        '@type': 'PostalAddress',
        addressLocality: profile.alumniOf.city,
        addressCountry: profile.alumniOf.country,
      },
    },
    nationality: profile.nationality && {
      '@type': 'Country',
      name: profile.nationality,
    },
    knowsAbout: skills,
    knowsLanguage: profile.knownLanguages,
    description: profile.description,
    email: profile.email,
  };

  const websiteSchema = {
    '@type': 'WebSite',
    ...website,
    url: siteUrl,
    name: settings?.siteName || siteHost,
    alternateName: profile.fullName,
    description: profile.description,
    author: person,
    publisher: person,
    inLanguage: ['en', 'id'],
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/blog?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <JsonLd data={personSchema} />
      <JsonLd data={websiteSchema} />
    </>
  );
}

export function ProfileStructuredData({ profile }: { profile: Profile }) {
  return (
    <JsonLd
      data={{
        '@type': 'ProfilePage',
        '@id': profileUrl,
        url: profileUrl,
        name: profile.fullName,
        description: profile.description,
        mainEntity: { ...person, '@type': 'Person', name: profile.fullName },
        isPartOf: website,
      }}
    />
  );
}

function projectEntity(product: (typeof products)[number]) {
  return {
    '@type': 'CreativeWork',
    '@id': `${product.url}/#project`,
    url: product.url,
    name: product.name,
    description: product.description,
    creator: person,
  };
}

export function WorkStructuredData() {
  return (
    <JsonLd
      data={{
        '@type': 'ItemList',
        '@id': `${siteUrl}/#work`,
        name: 'Things I’m building',
        itemListElement: products.map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: projectEntity(product),
        })),
      }}
    />
  );
}

export function ArchiveStructuredData({
  path,
  name,
  posts,
}: {
  path: string;
  name: string;
  posts: PostSummary[];
}) {
  const url = siteUrl + path;
  return (
    <JsonLd
      data={{
        '@type': 'CollectionPage',
        '@id': url,
        url,
        name,
        isPartOf: website,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: posts.map((post, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: post.title,
            url: articleUrl(post.slug),
          })),
        },
      }}
    />
  );
}

export function ArticleBreadcrumbs({ post }: { post: Post }) {
  return (
    <JsonLd
      data={{
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'All articles',
            item: `${siteUrl}/blog`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: post.title,
            item: articleUrl(post.slug),
          },
        ],
      }}
    />
  );
}

export function ArticleStructuredData({
  post,
  profile,
}: {
  post: Post;
  profile: Profile | null;
}) {
  const url = articleUrl(post.slug);
  const body = post.body ?? '';
  const mentions = products
    .filter(
      ({ url }) => body.includes(`](${url})`) || body.includes(`](${url}/)`)
    )
    .map(projectEntity);
  const schema = {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: post.title,
    mentions: mentions.length ? mentions : undefined,
    inLanguage: articleLanguage(post.slug),
    description: post.seoDescription || post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post._updatedAt,
    keywords: post.tags ?? undefined,
    image: post.mainImage?.asset
      ? urlFor(post.mainImage).width(1200).format('png').url()
      : undefined,
    author: {
      '@type': 'Person',
      ...person,
      name: profile?.fullName || 'Jution Candra Kirana',
      url: profileUrl,
    },
    publisher: person,
    isPartOf: website,
  };
  return <JsonLd data={schema} />;
}
