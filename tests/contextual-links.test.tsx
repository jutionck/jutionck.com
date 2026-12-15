import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import raw from 'rehype-raw';
import sanitize from 'rehype-sanitize';
import { contextualLinks } from '../lib/contextual-links';

const source = 'mengapa-saya-mulai-serius-membangun-blog-pribadi';
const react = 'react-performance-optimization';
const kuriku = 'kuriku-the-simple-lms';

function render(body: string, targets = [react, kuriku], slug = source) {
  const plugin = contextualLinks(slug, targets.map((slug) => ({ slug })));
  return renderToStaticMarkup(createElement(Markdown, {
    rehypePlugins: [raw, sanitize, plugin],
  }, body));
}

test('preserves prose and links only the first eligible mention per published destination', () => {
  assert.equal(render('Kuriku, React and React.'),
    `<p><a href="/blog/${kuriku}">Kuriku</a>, <a href="/blog/${react}">React</a> and React.</p>`);
  assert.equal(render('React Kuriku', []), '<p>React Kuriku</p>');
  assert.equal(render('React', [react], react), '<p>React</p>');
  assert.equal(render('Reactive Kurikulum'), '<p>Reactive Kurikulum</p>');
});

test('skips headings, code, existing links and unsafe raw HTML', () => {
  const body = '## React\n\n`React`\n\n    React\n\n[React](https://example.org)\n\n<script>React</script>';
  assert.equal(render(body), render(body, []));
  assert.doesNotMatch(render(body), /script|\/blog\//);
  const manual = `React. [Details](https://jutionck.com/blog/${react}#example)`;
  assert.equal(render(manual), render(manual, []));
});

test('keeps emphasis and links directly to the circuit breaker section', () => {
  const html = render('**Circuit breakers**', ['resilient-llm-api-clients-go'], 'building-scalable-microservices');
  assert.match(html, /<strong><a href="\/blog\/resilient-llm-api-clients-go#circuit-breaker-fail-fast-instead-of-piling-up">Circuit breakers<\/a><\/strong>/);
});
