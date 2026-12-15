import type { Post, PostSummary } from '@/sanity/lib/types';

type Candidate = PostSummary & { category?: string | null };

function topics(tags: PostSummary['tags']) {
  const keys = (tags ?? []).map((tag) => tag.trim().toLowerCase());
  return new Set(keys.filter(Boolean).map((key) => (key === 'go' ? 'golang' : key)));
}

function categoryScore(source: Post['category'], target: Candidate['category']) {
  if (!source || !target) return 0;
  if (source === target) return 3;
  // Services and the infrastructure that runs them share deployment concerns.
  return (source === 'backend' && target === 'devops') ||
    (source === 'devops' && target === 'backend') ? 1 : 0;
}

function keywords(text: string) {
  return new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
}

// The archive supplies newest-first summaries. Stable sorting preserves that
// order for ties and fills any remaining slots with recent posts.
export function selectRelatedPosts(post: Post, archive: readonly Candidate[]) {
  const source = topics(post.tags);
  const body = post.body ?? '';
  const headings = keywords((body.match(/^#{1,6}\s+.+$/gm) ?? []).join(' '));
  const words = keywords([post.title, post.excerpt, body].join(' '));
  const seen = new Set([post.slug]);

  return archive
    .filter(({ slug }) => {
      if (!slug || seen.has(slug)) return false;
      seen.add(slug);
      return true;
    })
    .map((candidate) => {
      const title = keywords(candidate.title);
      let score = categoryScore(post.category, candidate.category);
      for (const topic of topics(candidate.tags)) {
        if (source.has(topic)) score += 4;
        // Cross-category references should describe the destination itself.
        // Ignore short ambiguous words such as the English verb "go".
        else if (topic.length >= 3 && title.has(topic) && words.has(topic)) {
          score += headings.has(topic) ? 3 : 1;
        }
      }
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ candidate }) => candidate);
}
