import assert from 'node:assert/strict';
import test from 'node:test';
import { selectRelatedPosts } from '../lib/related-posts';
import type { Post } from '../sanity/lib/types';

function article(slug: string, category: string, tags: string[] | null, body = ''): Post {
  return {
    _id: slug, slug, title: slug, category, tags, body,
    excerpt: '', publishedAt: '2026-01-01', mainImage: null,
  };
}

test('topic ranking connects every article without duplicating cards', () => {
  const archive = [
    article('Writing', 'career', ['blogging'], 'Kuriku, React, microservices and Kubernetes'),
    article('Kuriku', 'others', ['kuriku']),
    article('LLM', 'backend', ['golang', 'llm']),
    article('Microservices', 'backend', ['Go', 'architecture'], 'React quickly.\n## Deploying with Kubernetes'),
    article('React', 'frontend', ['React']),
    article('Kubernetes', 'devops', ['Kubernetes']),
    article('Viper', 'backend', ['go', 'viper']),
  ];
  const incoming = new Set<string>();
  for (const source of archive) {
    const related = selectRelatedPosts(source, archive).map((p) => p.slug);
    assert.equal(new Set(related).size, 3);
    assert.ok(!related.includes(source.slug));
    related.forEach((slug) => incoming.add(slug));
    if (source.slug === 'Microservices') {
      assert.deepEqual(related, ['LLM', 'Viper', 'Kubernetes']);
    }
    if (source.slug === 'Kubernetes') assert.ok(related.includes('Microservices'));
  }
  assert.equal(incoming.size, archive.length);
});

test('normalizes Go aliases and repeated tags without changing archive order', () => {
  const source = article('Config', 'backend', [' Go ']);
  const recent = article('Recent', 'backend', null);
  const match = article('Older', 'other', ['GOLANG', 'go']);
  const same = article('Same', 'backend', ['go']);
  const archive = Object.freeze([recent, match, same]);
  assert.deepEqual(selectRelatedPosts(source, archive), [same, match, recent]);
});

test('uses recent unique posts when metadata is missing or the archive is small', () => {
  const source = article('One', '', null);
  const second = article('Two', '', null);
  const third = article('Three', '', []);
  assert.deepEqual(selectRelatedPosts(source, [source]), []);
  assert.deepEqual(selectRelatedPosts(source, [second, second, source, third]), [second, third]);
});
