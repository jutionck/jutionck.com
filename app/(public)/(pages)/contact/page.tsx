import Link from 'next/link';
import { Mail, MapPin, Github, Linkedin, ArrowUpRight } from 'lucide-react';
import { staticPageMetadata } from '@/lib/metadata';

import { getProfile } from '@/sanity/lib/content';

export const generateMetadata = staticPageMetadata(
  '/contact',
  'Contact',
  'Get in touch with Jution Candra Kirana.'
);

export default async function ContactPage() {
  const profile = await getProfile();
  const email = profile?.email || 'jutionck@gmail.com';
  const githubUrl = profile?.socialLinks?.find(
    (s) => s.platform === 'github'
  )?.url;
  const linkedinUrl = profile?.socialLinks?.find(
    (s) => s.platform === 'linkedin'
  )?.url;

  const networks = [
    {
      label: 'LinkedIn',
      href: linkedinUrl,
      text: 'Connect on LinkedIn',
      Icon: Linkedin,
    },
    { label: 'GitHub', href: githubUrl, text: 'View projects', Icon: Github },
  ];

  return (
    <section>
      <h1>Contact</h1>
      <p className='intro-copy'>
        Have a question about an article, a project idea, or an opportunity to
        collaborate? Reach out directly.
      </p>
      <dl className='contact-list'>
        <div>
          <dt>
            <Mail />
            Email
          </dt>
          <dd>
            <a href={`mailto:${email}`}>
              {email}
              <ArrowUpRight />
            </a>
          </dd>
        </div>
        {(profile?.location || profile?.timezone) && (
          <div>
            <dt>
              <MapPin />
              Location
            </dt>
            <dd>
              {profile.location || 'Jakarta'}
              {profile.country ? `, ${profile.country}` : ''}
              {profile.timezone ? ` · ${profile.timezone}` : ''}
            </dd>
          </div>
        )}
        {networks.map(
          ({ label, href, text, Icon }) =>
            href && (
              <div key={label}>
                <dt>
                  <Icon />
                  {label}
                </dt>
                <dd>
                  <a href={href} target='_blank' rel='noopener noreferrer'>
                    {text}
                    <ArrowUpRight />
                  </a>
                </dd>
              </div>
            )
        )}
      </dl>
      <p className='contact-note'>
        Want to know more first? <Link href='/about'>Read the About page</Link>.
      </p>
    </section>
  );
}
