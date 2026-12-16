import type { ReactNode } from 'react';
import Link from 'next/link';
import { Caveat, DM_Sans, Lora } from 'next/font/google';
import { ThemeToggle } from '@/components/theme-toggle';
import { getProfile } from '@/sanity/lib/content';
import CopyEmail from './copy-email';
import styles from './editorial.module.css';

const body = DM_Sans({ subsets: ['latin'] });
const serif = Lora({ subsets: ['latin'], variable: '--editorial-serif' });
const signature = Caveat({
  subsets: ['latin'],
  weight: '700',
  variable: '--editorial-hand',
});

export default async function Editorial({
  children,
  area = 'home',
}: {
  children: ReactNode;
  area?: 'home' | 'blog' | 'pages';
}) {
  const profile = await getProfile();
  const email = profile?.email;
  return (
    <div className={`${styles.frame} ${body.className} ${serif.variable}`}>
      <div
        className={
          area === 'home'
            ? `${styles.wide} ${signature.variable}`
            : styles.column
        }
      >
        <header className={styles.masthead}>
          <Link
            href='/'
            className={`${signature.className} ${styles.signature}`}
            aria-label='Jution home'
          >
            Jution
            <span aria-hidden='true' />
          </Link>
          <nav aria-label='Main'>
            <Link href='/#work'>Work</Link>
            <Link
              href={area === 'home' ? '/#writing' : '/blog'}
              aria-current={area === 'blog' ? 'location' : undefined}
            >
              Writing
            </Link>
            <Link href='/about'>About</Link>
            <ThemeToggle />
          </nav>
        </header>

        <main id='main-content' tabIndex={-1}>
          {children}
        </main>
        <footer className={styles.end}>
          <span>
            © {new Date().getFullYear()}{' '}
            {profile?.fullName || 'Jution Candra Kirana'}
          </span>
          {email && (
            <div>
              <a href={`mailto:${email}`}>{email}</a>
              <CopyEmail email={email} />
            </div>
          )}
          {area === 'pages' && (
            <nav aria-label='More pages'>
              <Link href='/about'>About</Link>
              <Link href='/contact'>Contact</Link>
              <Link href='/privacy'>Privacy Policy</Link>
              <Link href='/terms'>Terms of Use</Link>
            </nav>
          )}
        </footer>
      </div>
    </div>
  );
}
