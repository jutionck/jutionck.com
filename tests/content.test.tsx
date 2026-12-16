import assert from 'node:assert/strict';
import test from 'node:test';
import { report } from '../scripts/content/report';
import { topics } from '../scripts/content/topics';

const post = {
  title: 'Deployments', slug: topics[0].links[0], category: 'devops',
  excerpt: '', tags: null, body: '## Checks\nConfigure readiness and liveness.',
};

test('inventory and planning cover the complete backlog', () => {
  assert.match(report('audit', [post]), /Checks/);
  assert.equal(new Set(topics.map(t => t.id)).size, 18);
  for (const t of topics) assert.ok(report('topics', [post]).includes(' | ' + t.id + ' | '));
});

test('partial coverage retains the brief and links only to published matches', () => {
  const output = report('brief', [post]);
  assert.match(output, /CHECK SCOPE/);
  assert.match(output, /startupProbe/);
  assert.ok(output.includes(post.slug));
  assert.doesNotMatch(output, /building-scalable-microservices/);
});

test('likely duplicate blocks the outline and advances the default', () => {
  const archive = [{ ...post, title: 'K8s Readiness vs Liveness Probe' }];
  const output = report('brief', archive, 'probes');
  assert.match(output, /REVIEW EXISTING/);
  assert.doesNotMatch(output, /outline/);
  assert.match(report('brief', archive), /scale deployment to 0/);
});

test('fail closed for empty datasets and unknown topics', () => {
  assert.throws(() => report('brief', []), /No published/);
  assert.throws(() => report('brief', [post], 'unknown'), /Unknown topic/);
});

test('product readiness alone does not imply Kubernetes coverage', () => {
  const output = report('brief', [{ ...post, body: 'Assess product readiness.' }], 'probes');
  assert.match(output, /CANDIDATE/);
});
