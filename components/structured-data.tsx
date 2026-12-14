import { articleLanguage } from '@/lib/article-language';
import type { Post, Profile } from '@/sanity/lib/types';
import { urlFor } from '@/sanity/lib/image';
import { articleUrl, siteHost, siteUrl } from '@/lib/site.mjs';
import { getProfile, getSiteSettings, getSkillNames } from '@/sanity/lib/content';

function serializeJsonLd(data: object) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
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
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${siteUrl}/#person`,
    name: profile.fullName,
    alternateName: profile.alternateNames,
    url: siteUrl,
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
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: siteUrl,
    name: settings?.siteName || siteHost,
    alternateName: profile.fullName,
    description: profile.description,
    author: {
      '@id': `${siteUrl}/#person`,
    },
    inLanguage: 'en-US',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/blog?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(personSchema) }}
      />
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteSchema) }}
      />
    </>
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
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: post.title,
    inLanguage: articleLanguage(post.slug),
    description: post.seoDescription || post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post._updatedAt,
    keywords: post.tags ?? undefined,
    image: post.mainImage?.asset
      ? urlFor(post.mainImage).width(1200).url()
      : undefined,
    author: {
      '@type': 'Person',
      '@id': `${siteUrl}/#person`,
      name: profile?.fullName || 'Jution Candra Kirana',
      url: `${siteUrl}/about`,
    },
    isPartOf: { '@id': `${siteUrl}/#website` },
  };
  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
    />
  );
}
