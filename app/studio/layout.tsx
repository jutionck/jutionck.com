import type { ReactNode } from 'react';

export { metadata } from 'next-sanity/studio';

export default function StudioLayout({ children }: { children: ReactNode }) {
  return children;
}
