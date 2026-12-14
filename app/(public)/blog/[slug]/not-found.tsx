import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function PostNotFound() {
  return (
    <section className='archive-intro'>
      <h1>Post Not Found</h1>
      <p>The blog post you&apos;re looking for doesn&apos;t exist.</p>
      <Link className='all-writing' href='/blog'>
        <ArrowLeft size={17} />
        Back to all articles
      </Link>
    </section>
  );
}
