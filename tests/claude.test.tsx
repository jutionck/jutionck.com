import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { analyze, configuration, projectSettings } from '../scripts/content/claude';

const now = new Date('2026-12-16T12:00:00Z');
const env = { CONTENT_CLAUDE_ENABLED: 'true', JUTIONCK_ANTHROPIC_API_KEY: 'fake-secret' };
const post = { title: 'Kubernetes', excerpt: 'Deployment', slug: 'kube', category: 'devops',
  body: '## Health checks\nPRIVATE_BODY', tags: null };

function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'editorial-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}

const mock: typeof fetch = async (url, options) => {
  assert.equal(url, 'https://api.anthropic.com/v1/messages');
  assert.equal(options?.redirect, 'error');
  const payload = String(options?.body);
  assert.doesNotMatch(payload, /fake-secret|PRIVATE_BODY/);
  assert.match(payload, /Health checks/);
  assert.equal(JSON.parse(payload).max_tokens, 800);
  return Response.json({
    stop_reason: 'end_turn', usage: { input_tokens: 1000, output_tokens: 100 },
    content: [{ type: 'text', text: JSON.stringify({
      verdict: 'REFINE', matches: [0], reason: 'Sama', gap: 'Startup', angle: 'Eksperimen',
    }) }],
  });
};

test('requires explicit opt-in, key, valid limits and an open Jakarta date', () => {
  assert.throws(() => configuration({}, now), /disabled/);
  assert.throws(() => configuration({ ...env, CONTENT_CLAUDE_ENABLED: '1' }, now), /disabled/);
  assert.throws(() => configuration({ ...env, JUTIONCK_ANTHROPIC_API_KEY: '' }, now), /Missing/);
  assert.throws(() => configuration({ ...env, CONTENT_CLAUDE_DAILY: '-1' }, now), /Invalid/);
  assert.throws(() => configuration({ ...env, CONTENT_CLAUDE_MONTHLY_CENTS: '51' }, now), /Invalid/);
  assert.throws(() => configuration(env, new Date('2027-03-31T17:00Z')), /closed/);
});

test('only sends summary data and resolves indexes locally', async t => {
  const result = await analyze('probes', [post], env, fixture(t), mock, now);
  assert.deepEqual(result.matches, ['kube']);
  assert.equal(result.estimatedUSD, 0.0015);
  assert.equal(result.reservedUSD, 0.02);
});

test('one reservation wins concurrent calls, monthly cap persists across days', async t => {
  const root = fixture(t);
  const run = (date = now) => analyze('probes', [post], {
    ...env, CONTENT_CLAUDE_DAILY: '1', CONTENT_CLAUDE_MONTHLY_CENTS: '2',
  }, root, mock, date);
  const outcomes = await Promise.allSettled([run(), run()]);
  assert.equal(outcomes.filter(r => r.status === 'fulfilled').length, 1);
  await assert.rejects(run(), /Daily/);
  await assert.rejects(run(new Date('2026-12-16T17:00Z')), /Monthly/);
  await run(new Date('2026-12-31T17:00Z'));
});

test('rejects oversized input before spending and retains failed reservations without retry', async t => {
  const root = fixture(t);
  let calls = 0;
  const fail = async () => { calls++; throw new Error('fake-secret'); };
  const settings = { ...env, CONTENT_CLAUDE_DAILY: '1' };
  await assert.rejects(analyze('probes', Array(400).fill(post), settings, root, fail, now), /input limit/);
  assert.equal(calls, 0);
  await assert.rejects(analyze('probes', [post], settings, root, fail, now), /Reservation retained/);
  await assert.rejects(analyze('probes', [post], settings, root, fail, now), /Daily/);
  assert.equal(calls, 1);
});

test('rejects invalid API output and fabricated article matches', async t => {
  const root = fixture(t);
  for (const text of ['invalid', '{"matches":[99],"verdict":"UPDATE","reason":"a","gap":"b","angle":"c"}']) {
    await assert.rejects(analyze('probes', [post], env, root, async () => Response.json({
      stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 5 }, content: [{ type: 'text', text }],
    }), now), /invalid analysis/);
  }
});

test('HTTP diagnostics classify errors without echoing provider data or retrying', async t => {
  for (const [status, code] of [[400, 'INVALID_REQUEST'], [401, 'AUTHENTICATION'], [402, 'BILLING'],
    [403, 'PERMISSION'], [404, 'NOT_FOUND'], [429, 'RATE_LIMIT'], [529, 'OVERLOADED']] as const) {
    let calls = 0;
    const root = fixture(t);
    await assert.rejects(analyze('probes', [post], env, root, async () => {
      calls++;
      return Response.json({ error: { message: 'fake-secret PRIVATE_BODY' } },
        { status, headers: { 'request-id': 'req_fake-secret' } });
    }, now), (error: Error) => {
      assert.ok(error.message.includes(code) && error.message.includes('HTTP ' + status));
      assert.doesNotMatch(error.message, /fake-secret|PRIVATE_BODY/);
      return true;
    });
    assert.equal(calls, 1);
  }
});

test('distinguishes spend caps, timeout and malformed provider JSON', async t => {
  const root = fixture(t);
  await assert.rejects(analyze('probes', [post], env, root, async () => Response.json({
    error: { details: { error_code: 'enforced_spend_limit_reached' } },
  }, { status: 429 }), now), /SPEND_LIMIT/);
  await assert.rejects(analyze('probes', [post], env, root, async () => {
    throw new DOMException('fake-secret', 'TimeoutError');
  }, now), /TIMEOUT/);
  await assert.rejects(analyze('probes', [post], env, root, async () => new Response('bad'), now), /INVALID_RESPONSE_JSON/);
});

test('truncation preserves usage and safe request ID without retaining generated text', async t => {
  const root = fixture(t);
  await assert.rejects(analyze('probes', [post], env, root, async () => Response.json({
    stop_reason: 'max_tokens', usage: { input_tokens: 1000, output_tokens: 800 },
    content: [{ type: 'text', text: 'fake-secret PRIVATE_BODY' }],
  }, { headers: { 'request-id': 'req_12345678' } }), now), /OUTPUT_TRUNCATED.*req_12345678.*0\.005000/);
  const log = readFileSync(join(root, '2026-12', '2026-12-16-0.json'), 'utf8');
  assert.doesNotMatch(log, /fake-secret|PRIVATE_BODY/);
  assert.equal(JSON.parse(log).estimatedUSD, 0.005);
});

test('project key takes precedence and generic credentials never enable access', () => {
  const shell = { CONTENT_CLAUDE_ENABLED: 'true', ANTHROPIC_API_KEY: 'other-app' };
  assert.throws(() => configuration(projectSettings({}, shell), now), /Missing JUTIONCK/);
  const scoped = { ...shell, JUTIONCK_ANTHROPIC_API_KEY: 'shell-only' };
  assert.equal(configuration(projectSettings({}, scoped), now).key, 'shell-only');
  assert.equal(configuration(projectSettings(env, scoped), now).key, 'fake-secret');
  assert.throws(() => configuration(projectSettings({ JUTIONCK_ANTHROPIC_API_KEY: '' }, scoped), now), /Missing/);
});

const validAnalysis = { verdict: 'UPDATE', matches: [0], reason: 'Terkait', gap: 'Startup', angle: 'Uji' };

function simulateAnalysis(t: TestContext, text: string) {
  return analyze('probes', [post], env, fixture(t), async () => Response.json({
    stop_reason: 'end_turn', usage: { input_tokens: 800, output_tokens: 150 },
    content: [{ type: 'text', text }],
  }), now);
}

test('requests strict structured output for the five editorial fields', async t => {
  const result = await analyze('probes', [post], env, fixture(t), async (url, options) => {
    const { format } = JSON.parse(String(options?.body)).output_config;
    assert.equal(format.type, 'json_schema');
    assert.equal(format.schema.additionalProperties, false);
    assert.deepEqual(format.schema.required.sort(), Object.keys(validAnalysis).sort());
    assert.deepEqual(format.schema.properties.verdict.enum, ['NEW', 'REFINE', 'UPDATE']);
    assert.equal(format.schema.properties.matches.items.type, 'integer');
    return mock(url, options);
  }, now);
  assert.equal(result.verdict, 'REFINE');
});

test('accepts complete JSON fences with LF or CRLF', async t => {
  for (const label of ['json', 'JSON', '']) {
    const newline = label ? '\r\n' : '\n';
    const text = ['```' + label, JSON.stringify(validAnalysis), '```'].join(newline);
    const result = await simulateAnalysis(t, text);
    assert.deepEqual(result.matches, ['kube']);
    assert.equal(result.estimatedUSD, 0.00155);
  }
});

test('rejects extra prose, incomplete fences, unrelated languages and multiple blocks', async t => {
  const data = JSON.stringify(validAnalysis);
  const block = '```json\n' + data + '\n```';
  for (const text of ['Intro ' + block, block + ' note', block + '\n' + block,
    '```json\n' + data, '```js\n' + data + '\n```']) {
    await assert.rejects(simulateAnalysis(t, text), /INVALID_MODEL_JSON/);
  }
});

test('rejects unexpected keys, missing fields, invalid text, indexes and verdicts', async t => {
  for (const patch of [{ extra: true }, { reason: undefined }, { gap: ' ' }, { angle: 'a\nb' },
    { matches: [] }, { matches: [0, 0] }, { matches: ['0'] }, { verdict: 'PUBLISH' }]) {
    await assert.rejects(simulateAnalysis(t, JSON.stringify({ ...validAnalysis, ...patch })), /INVALID_SCHEMA/);
  }
});
