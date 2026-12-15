import { selectRelatedPosts } from '@/lib/related-posts';
import { cache } from 'react';
import { client } from './client';
import * as queries from './queries';
import type {
  Homepage,
  Post,
  PostSummary,
  Profile,
  SiteSettings,
} from './types';

// Tags match the Sanity document types sent to /api/revalidate.
function read<T>(
  query: string,
  tags: string[],
  params: Record<string, string> = {}
) {
  return client.fetch<T>(query, params, { next: { tags, revalidate: 3600 } });
}

// These reads are shared across layouts, metadata and sections in one render.
// Cross-request freshness remains controlled by the tagged Next.js data cache.
export const getSiteSettings = cache(() =>
  read<SiteSettings | null>(queries.siteSettingsQuery, ['siteSettings'])
);

export const getProfile = cache(() =>
  read<Profile | null>(queries.profileQuery, ['profile'])
);

export const getHomepage = cache(() =>
  read<Homepage | null>(queries.homepageQuery, ['homepage'])
);

export const getPost = cache((slug: string) =>
  read<Post | null>(queries.postBySlugQuery, ['post', `post:${slug}`], { slug })
);

export const getPosts = cache(function getPosts(category = '', search = '') {
  return read<(PostSummary & { category: string })[]>(
    queries.allPostsQuery,
    ['post'],
    {
      category,
      search,
    }
  );
});

export function getLatestPosts() {
  return read<PostSummary[]>(queries.latestPostsQuery, ['post']);
}

export async function getRelatedPosts(post: Post) {
  return selectRelatedPosts(post, await getPosts());
}

export function getPostSlugs() {
  return read<{ slug: string }[]>(queries.allPostSlugsQuery, ['post']);
}

export function getSitemapPosts() {
  return read<{ slug: string; _updatedAt: string }[]>(
    queries.sitemapPostsQuery,
    ['post']
  );
}

export function getSkillNames() {
  return read<string[]>(queries.skillNamesQuery, ['skillCategory']);
}
