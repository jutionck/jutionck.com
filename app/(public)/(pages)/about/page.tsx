import { ProfileStructuredData } from '@/components/structured-data';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { staticPageMetadata } from '@/lib/metadata';

import { getProfile } from '@/sanity/lib/content';
import { urlFor } from '@/sanity/lib/image';

export const generateMetadata = staticPageMetadata(
  '/about',
  'About',
  'About Jution Candra Kirana — full-stack developer and tech educator.'
);

export default async function AboutPage() {
  const profile = await getProfile();
  const avatarUrl = profile?.avatar?.asset
    ? urlFor(profile.avatar).width(240).height(240).url()
    : undefined;

  const facts = [
    ['Experience', profile?.experienceLabel],
    ['Education', profile?.heroEducationLabel],
    ['Background', profile?.employers?.map(({ name }) => name).join(', ')],
    ['Languages', profile?.knownLanguages?.join(', ')],
  ].filter(([, value]) => value);

  return (
    <article>
      <header className='profile-intro'>
        {avatarUrl && <Image src={avatarUrl} width={104} height={104} alt='' />}
        <div>
          <span>About</span>
          <h1>{profile?.fullName || 'Jution Candra Kirana'}</h1>
          <p>{profile?.jobTitle || 'Full-Stack Developer & Tech Educator'}</p>
        </div>
      </header>
      <p className='intro-copy'>
        {profile?.description ||
          'Experienced full-stack developer and tech educator from Indonesia, focused on building reliable backend systems and sharing what I learn along the way.'}
      </p>
      {facts.length > 0 && (
        <dl>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className='profile-links'>
        <Link href='/blog'>
          Read the blog <ArrowRight size={18} />
        </Link>
        <Link href='/contact'>
          Get in touch <ArrowRight size={18} />
        </Link>
      </div>
      {profile && <ProfileStructuredData profile={profile} />}
    </article>
  );
}
