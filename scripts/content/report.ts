import { articleUrl } from '../../lib/site.mjs';
import { topics } from './topics';

export type Article = {
  title: string; slug: string; category: string; body: string;
  tags: string[] | null; excerpt: string;
};

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
    .replace(/\bk8s\b/g, 'kubernetes').replace(/\bgolang\b/g, 'go');
}

export function headings(post: Article) {
  return (post.body || '').replace(/^```[^]*?^```.*$/gm, '').match(/^#{1,4} .+$/gm) ?? [];
}

function overlap(query: string, text: string) {
  const words = new Set(normalize(text).split(' '));
  const keys = [...new Set(normalize(query).split(' '))];
  return keys.filter(k => words.has(k)).length / keys.length;
}

function assess(topic: typeof topics[number], posts: Article[]) {
  const matches = posts.map(post => {
    const titles = [post.title, post.slug];
    const score = Math.max(...titles.map(t => overlap(topic.keyword, t)));
    const section = headings(post).find(h => overlap(topic.keyword, h) >= 0.75 ||
      topic.signals.some(s => normalize(h).includes(normalize(s))));
    const prose = normalize([post.excerpt, ...(post.tags ?? []), post.body].join(' '));
    const signal = topic.signals.find(term => (' ' + prose + ' ').includes(' ' + normalize(term) + ' '));
    const duplicate = score >= 0.8 || titles.some(t => normalize(t) === normalize(topic.question));
    return { post, duplicate, section, signal, score };
  });
  const duplicate = matches.find(m => m.duplicate);
  const partial = matches.filter(m => m.section || m.signal || m.score >= 0.6);
  const related = topic.links.map(slug => posts.find(p => p.slug === slug))
    .filter((p): p is Article => Boolean(p));
  const status = duplicate ? 'REVIEW EXISTING' : partial.length ? 'CHECK SCOPE' : 'CANDIDATE';
  return { topic, duplicate, partial, related, status };
}

function link(p: Article) {
  return '[' + p.title.replace(/[\[\]\r\n]/g, ' ') + '](' + articleUrl(p.slug) + ')';
}

export function report(mode: string, posts: Article[], id?: string) {
  if (!posts.length) throw new Error('No published posts found. Check the public dataset.');
  if (mode === 'audit') {
    return ['# Published articles (' + posts.length + ')', ...posts.map(p => [
      '## ' + link(p), [p.category, ...(p.tags ?? [])].join(' · '),
      p.excerpt, headings(p).map(h => '- ' + h.replace(/^#+ /, '')).join('\n') || 'Review missing headings.',
    ].join('\n\n'))].join('\n\n');
  }
  const items = topics.map(t => assess(t, posts));
  if (mode === 'topics') return ['# Editorial backlog', ...items.map(({ topic: t, status, duplicate, partial }) =>
    [t.priority, t.id, t.cluster, t.language, t.keyword, status,
      duplicate?.post.slug ?? partial.map(m => m.post.slug).join(', ')].join(' | '))].join('\n\n');
  if (mode !== 'brief') throw new Error('Expected audit, topics or brief.');
  const item = items.find(m => id ? m.topic.id === id : !m.duplicate);
  if (!item) throw new Error(id ? 'Unknown topic. Run pnpm content:topics.' : 'Review existing articles first.');
  const { topic: t, duplicate, partial, related, status } = item;
  if (duplicate) return '# REVIEW EXISTING\n\nCheck for an update before drafting another article.\n\n' + link(duplicate.post);
  const outline = t.id === 'probes'
    ? ['Quick decision table', 'Slow startup and startupProbe', 'Readiness and routing', 'Liveness and restarts', 'Failure experiment with manifests', 'Observed results and references']
    : t.language === 'id'
    ? ['Jawaban singkat', 'Konteks dan batasan', 'Contoh nyata', 'Hasil dan kompromi', 'Referensi']
    : ['Short answer', 'Setup and assumptions', 'Worked example', 'Results and limitations', 'References'];
  return [
    '# ' + t.question, [t.priority, t.cluster, t.language, status].join(' · '),
    '## Target keyword', t.keyword,
    '## Scope review', ...partial.map(m => link(m.post) + ' — ' + (m.section || m.signal || 'similar title')),
    partial.length ? 'Differentiate the example or update the existing section.' : 'Check intent manually before drafting.',
    '## Evidence to collect', t.evidence,
    '## Suggested Markdown outline', outline.map(s => '- ' + s).join('\n'),
    '## Suggested internal links', related.map(p => '- ' + link(p)).join('\n') || 'No published match.',
    '## Editorial review', '- [ ] Verify primary sources and versions.\n- [ ] Confirm personal claims and reproduce examples.\n- [ ] Check links and obtain author approval.',
  ].join('\n\n');
}
