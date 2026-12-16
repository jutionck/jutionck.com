import Image from 'next/image';
import { ArrowUpRight, Github, Linkedin, ArrowDown } from 'lucide-react';
import { products } from '@/lib/products';
import { WorkStructuredData } from '@/components/structured-data';
import LatestPosts from '@/components/latest-posts';
import { staticPageMetadata } from '@/lib/metadata';
import { getProfile } from '@/sanity/lib/content';
import { urlFor } from '@/sanity/lib/image';
import CursorGrid from './cursor-grid';
import Editorial from './editorial';
import styles from './home.module.css';

export const generateMetadata = staticPageMetadata(
  '',
  'Jution Candra Kirana — Builder & Educator',
  'I build software, run businesses, and teach people how to code. Explore my projects, teaching, and writing on software engineering.',
);

const socials = [
  { name: 'GitHub', Icon: Github },
  { name: 'LinkedIn', Icon: Linkedin },
];

export default async function Home() {
  const profile = await getProfile();
  const email = profile?.email;
  const contact = email ? `mailto:${email}` : '/contact';

  return (
    <Editorial>
      <CursorGrid />
      <div className={styles.home}>
        <div className={styles.intro}>
          {profile?.avatar?.asset ? (
            <Image
              className={styles.portrait}
              alt=''
              width={92}
              height={92}
              src={urlFor(profile.avatar).width(220).height(220).url()}
            />
          ) : (
            <svg
              className={styles.plane}
              viewBox='0 0 270 200'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
              strokeLinejoin='round'
              aria-hidden='true'
            >
              <path
                strokeDasharray='5 7'
                d='M5 164C85 203 161 125 113 119C65 113 101 205 196 76'
              />
              <g>
                <path
                  strokeWidth='3'
                  d='M127 46L249 9 211 105 184 70 166 89 167 60Z M167 60L249 9 184 70 166 89 M166 89L191 80'
                />
                <path
                  fill='currentColor'
                  opacity='.16'
                  d='M167 60L249 9 184 70 166 89Z'
                />
              </g>
            </svg>
          )}
          <h1>
            Hi, I’m{' '}
            <span>
              Jution
              <svg viewBox='0 0 212 18' aria-hidden='true'>
                <path pathLength='1' d='M3 14 Q91 -2 208 6 Q141 4 74 15' />
              </svg>
            </span>
            .
          </h1>

          <p className={styles.lead}>
            I build software products
            <br />
            and teach technology.
          </p>
          <p>
            Based in Indonesia, I build tools for everyday problems and teach
            developers at <a href='https://enigmacamp.com'>Enigma Camp</a>.
          </p>
          <div className={styles.links}>
            <a className={styles.cta} href='#work'>
              Explore my work <ArrowDown />
            </a>
            <a href={contact}>
              Get in touch <ArrowUpRight />
            </a>
          </div>
        </div>
        <section id='work'>
          <h2>Selected work</h2>
          <div className={styles.projects}>
            {products.map(({ name, icon, url, description }, index) => {
              const featured = index === 0;
              const compact = index > 2;
              return (
                <a
                  key={url}
                  href={url}
                  className={
                    featured
                      ? styles.feature
                      : compact
                        ? styles.compact
                        : styles.card
                  }
                >
                  {(featured || compact) && (
                    <Image
                      src={`/products/${icon}`}
                      alt=''
                      width={40}
                      height={40}
                      unoptimized
                    />
                  )}
                  <h3>
                    {name} {!featured && <ArrowUpRight />}
                  </h3>
                  <p>{description}</p>
                  {featured && (
                    <span>
                      Visit {name} <ArrowUpRight />
                    </span>
                  )}
                  {!compact && (
                    <div className={styles.frame}>
                      <Image
                        src={`/products/${icon.split('.')[0]}.webp`}
                        alt=''
                        width={560}
                        height={featured ? 350 : 294}
                        unoptimized
                      />
                    </div>
                  )}
                </a>
              );
            })}
          </div>
        </section>
        <section id='teaching' className={styles.split}>
          <h2>Teaching</h2>
          <div>
            <h3>Beyond building, I teach.</h3>
            <p>
              I’ve helped <strong>500+ developers</strong> learn software
              engineering through bootcamps and corporate training, including
              teams at Bank Danamon and Bank Mandiri.
            </p>
            <a href={contact}>
              Let’s plan a workshop <ArrowUpRight />
            </a>
          </div>
        </section>
        <LatestPosts />
        <section className={styles.split}>
          <h2>Now</h2>
          <p>
            I’m building <a href={products[0].url}>Sobat Psikotes</a> and{' '}
            <a href={products[1].url}>Kasloka</a>, and teaching software
            engineering at <a href='https://enigmacamp.com'>Enigma Camp</a>.
          </p>
        </section>
        <section className={styles.contact}>
          <h2>Have something in mind?</h2>
          <div className={styles.links}>
            <a className={styles.cta} href={contact}>
              Let’s talk <ArrowUpRight />
            </a>
            {socials.map(({ name, Icon }) => {
              const url = profile?.socialLinks?.find(
                (link) => link.platform === name.toLowerCase(),
              )?.url;
              return (
                url && (
                  <a href={url} key={name}>
                    <Icon />
                    {name}
                    <ArrowUpRight />
                  </a>
                )
              );
            })}
          </div>
        </section>

        <WorkStructuredData />
      </div>
    </Editorial>
  );
}
