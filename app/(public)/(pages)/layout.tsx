import type { ReactNode } from 'react';
import ScrollToTop from '@/components/scroll-to-top';
import Editorial from '../editorial';
import './pages.css';

export default function PagesLayout({ children }: { children: ReactNode }) {
  return (
    <Editorial area='pages'>
      <div className='info-page'>{children}</div>
      <ScrollToTop />
    </Editorial>
  );
}
