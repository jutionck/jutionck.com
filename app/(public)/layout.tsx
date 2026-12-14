import type { ReactNode } from 'react';
import SkipLink from '@/components/skip-link';
import StructuredData from '@/components/structured-data';
import { siteMetadata } from '@/lib/metadata';
import { getProfile, getSiteSettings } from '@/sanity/lib/content';

export async function generateMetadata() {
  const [settings, profile] = await Promise.all([getSiteSettings(), getProfile()]);
  return siteMetadata(settings, profile);
}

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <StructuredData />
      <SkipLink />
      {children}
    </>
  );
}
