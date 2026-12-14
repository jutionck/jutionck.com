import { articleLanguage } from '@/lib/article-language';
import type { Metadata, ResolvingMetadata } from 'next';
import type { Image } from 'sanity';
import { urlFor } from '@/sanity/lib/image';
import type { Post, Profile, SiteSettings } from '@/sanity/lib/types';
import { articleUrl, feedUrl, profileUrl, siteHost, siteUrl } from './site.mjs';

function alternates(canonical: string) {
  return {
    canonical,
    types: {
      'application/rss+xml': [{ url: feedUrl, title: `${siteHost} — RSS` }],
    },
  };
}

function socialImages(image: Image | null | undefined, title: string) {
  const width = 1200;
  const height = 630;
  const url = image?.asset
    ? urlFor(image).width(width).height(height).format('png').url()
    : `${siteUrl}/social.png`;
  return {
    openGraph: [{ url, width, height, alt: title }],
    twitter: [url],
  };
}

export function siteMetadata(
  siteSettings: SiteSettings | null,
  profile: Profile | null
): Metadata {
  const author = profile?.fullName || 'Jution Candra Kirana';
  const title =
    siteSettings?.title ||
    'Jution Candra Kirana - Tech Edu & Fullstack Developer';
  const description =
    profile?.description ||
    'Jution Candra Kirana - Experienced full-stack developer and tech educator from Indonesia.';
  const images = socialImages(siteSettings?.ogImage, title);

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    keywords: siteSettings?.keywords,
    authors: [{ name: author, url: profileUrl }],
    creator: author,
    publisher: author,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: siteUrl,
      title,
      description,
      siteName: siteSettings?.siteName || siteHost,
      images: images.openGraph,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: siteSettings?.twitterHandle,
      images: images.twitter,
    },
    robots: {
      googleBot: {
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    verification: siteSettings?.googleSiteVerification
      ? { google: siteSettings.googleSiteVerification }
      : undefined,
    icons: {
      icon: [
        {
          url: '/favicon.ico?v=2',
          type: 'image/x-icon',
          sizes: '16x16 32x32 48x48 64x64 128x128 256x256',
        },
        { url: '/favicon-16.png?v=2', sizes: '16x16', type: 'image/png' },
        { url: '/favicon-32.png?v=2', sizes: '32x32', type: 'image/png' },
      ],
      apple: [
        { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      ],
    },
  };
}

// Next replaces nested metadata objects, so subpages explicitly inherit social images.
export async function pageMetadata(
  path: string,
  title: string,
  description: string,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { openGraph, twitter } = await parent;
  const url = siteUrl + path;
  return {
    title,
    description,
    alternates: alternates(url),
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      siteName: openGraph?.siteName ?? siteHost,
      locale: 'en_US',
      images: openGraph?.images ?? undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: twitter?.images ?? undefined,
    },
  };
}

export function staticPageMetadata(
  path: string,
  title: string,
  description: string
) {
  return async (_props: unknown, parent: ResolvingMetadata) => {
    const { creator } = await parent;
    const pageTitle = path && creator ? `${title} — ${creator}` : title;
    return pageMetadata(path, pageTitle, description, parent);
  };
}

export function articleMetadata(post: Post, siteName = siteHost): Metadata {
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const url = articleUrl(post.slug);
  const images = socialImages(post.mainImage, title);
  return {
    title,
    description,
    alternates: alternates(url),
    openGraph: {
      type: 'article',
      authors: [profileUrl],
      siteName,
      locale: articleLanguage(post.slug) === 'id' ? 'id_ID' : 'en_US',
      url,
      publishedTime: post.publishedAt,
      modifiedTime: post._updatedAt,
      tags: post.tags ?? undefined,
      title,
      description,
      images: images.openGraph,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: images.twitter,
    },
  };
}
