import Image from 'next/image';
import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import LatestPosts from '@/components/latest-posts';
import { staticPageMetadata } from '@/lib/metadata';
import { getProfile } from '@/sanity/lib/content';
import { urlFor } from '@/sanity/lib/image';
import Editorial from './editorial';
import styles from './home.module.css';

export const generateMetadata = staticPageMetadata(
  '',
  'Jution Candra Kirana — Builder & Educator',
  'I build software, run businesses, and teach people how to code. Explore my projects, teaching, and writing on software engineering.'
);

const products = [
  {
    name: 'Sobat Psikotes',
    icon: 'sobat.svg',
    url: 'https://sobatpsikotes.com',
    description: 'Online psychological assessments for hiring teams.',
  },
  {
    name: 'Kasloka',
    icon: 'kasloka.png',
    url: 'https://kasloka.com',
    description: 'Track spending and split bills with friends.',
  },
  {
    name: 'Kuriku',
    icon: 'kuriku.svg',
    url: 'https://kuriku.my.id',
    description: 'A simple learning management system.',
  },
  {
    name: 'R2Rack',
    icon: 'r2rack.svg',
    url: 'https://r2rack.jutionck.com',
    description: 'Manage Cloudflare R2 storage from your desktop.',
  },
];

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
      <div className={styles.home}>
        <div className={styles.intro}>
          {profile?.avatar?.asset && (
            <Image
              className={styles.portrait}
              alt=''
              width={92}
              height={92}
              src={urlFor(profile.avatar).width(220).height(220).url()}
            />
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
          <p>I build software, run businesses, and teach people how to code.</p>
          <p>
            Currently building <a href={products[0].url}>Sobat Psikotes</a> and{' '}
            <a href={products[1].url}>Kasloka</a>, while teaching technology at{' '}
            <a href='https://enigmacamp.com'>Enigma Camp</a>.
          </p>
          <div className={styles.links}>
            <a href={contact}>
              <Mail />
              Get in touch
              <ArrowUpRight />
            </a>
            {socials.map(({ name, Icon }) => {
              const url = profile?.socialLinks?.find(
                (link) => link.platform === name.toLowerCase()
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
        </div>

        <section id='work'>
          <h2>Things I’m building</h2>
          <ul>
            {products.map(({ name, icon, url, description }) => (
              <li key={url}>
                <a className={styles.product} href={url}>
                  <Image
                    src={`/products/${icon}`}
                    width={36}
                    height={36}
                    alt=''
                    unoptimized
                  />
                  <strong>{name}</strong>
                  <span>{description}</span>
                  <ArrowUpRight />
                  <Image
                    className={styles.preview}
                    width={280}
                    height={168}
                    alt=''
                    unoptimized
                    src={`/products/${icon.split('.')[0]}.webp`}
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id='teaching'>
          <h2>Teaching</h2>
          <p>
            I’ve helped 500+ developers learn software engineering through
            bootcamps and corporate training, including teams at Bank Danamon
            and Bank Mandiri.
          </p>
          <a href={contact}>
            Let’s plan a workshop <ArrowUpRight />
          </a>
        </section>

        <LatestPosts />
      </div>
    </Editorial>
  );
}
