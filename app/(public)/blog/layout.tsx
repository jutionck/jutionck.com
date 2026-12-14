import type { ReactNode } from 'react';
import ScrollToTop from '@/components/scroll-to-top';
import Editorial from '../editorial';
import './blog.css';

export default function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <Editorial area='blog'>
      <div className='writing-site'>
        {children}
        <ScrollToTop />
      </div>
    </Editorial>
  );
}
