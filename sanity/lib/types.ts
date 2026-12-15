import type { Image } from 'sanity';

// Public query results, independent of Studio's document editor and UI components.
export type SiteSettings = {
  title: string;
  siteName: string;
  logoText: string;
  keywords?: string[];
  ogImage?: Image;
  twitterHandle?: string;
  googleSiteVerification?: string;
};

export type Profile = {
  fullName: string;
  alternateNames?: string[];
  jobTitle: string;
  avatar?: Image;
  description?: string;
  bioSegments?: { text: string; bold?: boolean }[];
  heroStack?: string[];
  heroEducationLabel?: string;
  experienceLabel?: string;
  email: string;
  location?: string;
  country?: string;
  timezone?: string;
  socialLinks?: { platform: string; url: string }[];
  employers?: { name: string; country?: string }[];
  alumniOf?: { name?: string; city?: string; country?: string };
  nationality?: string;
  knownLanguages?: string[];
};

export type Homepage = {
  blogIndexBadgeText?: string;
  blogIndexTitle?: string;
  blogIndexDescription?: string;
};

export type PostSummary = {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  mainImage: Image | null;
  readTime?: string | null;
  tags?: string[] | null;
};

export type Post = PostSummary & {
  _updatedAt?: string;
  category?: string | null;
  body: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
};
