import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, RotateCcw } from 'lucide-react';
import styles from './recovery.module.css';

const messages: Record<number, [string, string]> = {
  400: ['Something’s off with this link.', 'Check the address for extra characters, then try opening it again.'],
  401: ['Sign-in required.', 'Sign in with your account, then open this link again.'],
  403: ['This page is private.', 'You’ll need permission from the owner to view this page.'],
  404: ['This page flew off course.', 'The link may be out of date, or the address may have a typo.'],
  405: ['That action isn’t available.', 'Return home and follow a link to the page you need.'],
  429: ['Let’s take a short pause.', 'Too many requests arrived at once. Give it a minute before trying again.'],
  500: ['A little turbulence.', 'Something went wrong on this end. Please give it a moment and try again.'],
  502: ['Connection interrupted.', 'A service didn’t respond as expected. Try again in a moment.'],
  503: ['Temporarily grounded.', 'The site is taking a short break. Please check back in a few minutes.'],
  504: ['That took too long.', 'A service took too long to respond. Please try again in a moment.'],
};

const flightPath = 'M43 173C97 210 203 214 228 180C245 149 195 159 216 188C256 228 395 176 437 87';

type RecoveryProps = { status: number; article?: boolean; retry?: () => void };

export default function Recovery({ status, article, retry }: RecoveryProps) {
  const Container = article ? 'section' : 'main';
  const [title, detail] = article
    ? ['This article flew off course.', 'It may have moved. You can still find all my published articles in Writing.']
    : messages[status] ?? ['Something went wrong.', 'Please check the address or return to the homepage.'];

  const secondary = article
    ? { href: '/', label: 'Back home' }
    : status === 404
      ? { href: '/#work', label: 'View projects' }
      : { href: '/contact', label: 'Contact me' };

  return (
    <Container className={styles.recovery} aria-labelledby='recovery-title'>
      {!article && <Link href='/' aria-label='Jution home' className={styles.logo}>Jution<span>.</span></Link>}
      <div className={styles.content}>
        <div className={styles.scene}>
          <span>{status}</span>
          <svg viewBox='0 0 520 220' aria-hidden='true' fill='none' stroke='currentColor' strokeWidth='2.4' strokeLinecap='round' strokeLinejoin='round'>
            <path d='M17 166q11-3 17 6m-17 1 14-13' />
            <defs>
              <mask id='flight-trail'>
                <path className={styles.trail} d={flightPath} pathLength='1' stroke='white' strokeWidth='6' />
              </mask>
            </defs>
            <path mask='url(#flight-trail)' strokeDasharray='5 9' d={flightPath} />
            <g className={styles.plane} style={{ offsetPath: `path("${flightPath}")` }}>
              <path fill='var(--paper,#faf9f5)' d='M392 53 496 14 458 96 440 72 419 83 420 61Z' />
              <path fill='currentColor' d='M420 61 496 14 433 66 419 83Z' />
              <path d='M433 66 458 96M440 72 433 66' />
            </g>
            <path d='m77 74 1 18m-9-8 18-2M374 186v14m-7-7h14M401 29l-8-9m-7 18-13-3' />
            <circle cx='111' cy='40' r='3' /><circle cx='463' cy='141' r='4' />
          </svg>
        </div>
        <h1 id='recovery-title'>{title}</h1>
        <p>{detail}</p>
        <div className={styles.actions}>
          {retry ? (
            <button type='button' onClick={retry}><RotateCcw size={17} aria-hidden />Try again</button>
          ) : (
            <Link href={article ? '/blog' : '/'}><ArrowLeft size={18} aria-hidden />{article ? 'All articles' : 'Back home'}</Link>
          )}
          {retry ? (
            // Reload the document if the router itself failed.
            // eslint-disable-next-line @next/next/no-html-link-for-pages
            <a href='/'>Back home<ArrowUpRight size={17} aria-hidden /></a>
          ) : (
            <Link href={secondary.href}>{secondary.label}<ArrowUpRight size={17} aria-hidden /></Link>
          )}
        </div>
      </div>
    </Container>
  );
}
