import type { PostSummary } from '@/sanity/lib/types';

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export function PostMeta({
  post,
  category,
}: {
  post: PostSummary;
  category?: string;
}) {
  return (
    <div className='post-meta'>
      {category && <span>{category}</span>}
      {Number.isFinite(Date.parse(post.publishedAt)) && (
        <time dateTime={post.publishedAt}>
          {dateFormat.format(new Date(post.publishedAt))}
        </time>
      )}
      {post.readTime && <span>{post.readTime}</span>}
    </div>
  );
}

export function Tags({ tags }: Pick<PostSummary, 'tags'>) {
  return tags?.length ? (
    <ul className='post-tags' aria-label='Tags'>
      {tags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  ) : null;
}
