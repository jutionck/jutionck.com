import { articleLanguage } from '@/lib/article-language';
import Image from 'next/image';
import Link from 'next/link';
import { postImageUrl } from '@/sanity/lib/image';
import type { PostSummary } from '@/sanity/lib/types';

export default function RelatedPosts({ posts }: { posts: PostSummary[] }) {
  if (!posts.length) return null;

  return (
    <section className='related-writing'>
      <h2>Continue reading</h2>
      {posts.map((post) => (
        <Link key={post.slug} href={`/blog/${post.slug}`}>
          {post.mainImage?.asset && (
            <Image
              src={postImageUrl(post.mainImage, 240)}
              width={96}
              height={54}
              alt=''
            />
          )}
          <strong lang={articleLanguage(post.slug)}>{post.title}</strong>
          <small>{post.readTime}</small>
        </Link>
      ))}
    </section>
  );
}
