import { homedir } from 'node:os';
import { join } from 'node:path';
import { analyze, configuration, projectSettings } from './claude';
import { topics } from './topics';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { createClient } from '@sanity/client';
import { report, type Article } from './report';

async function main() {
  const [mode, id] = process.argv.slice(2);
  const local = existsSync('.env.local') ? parseEnv(readFileSync('.env.local', 'utf8')) : {};
  const env = projectSettings(local, process.env);
  const useClaude = mode === 'semantic' || (mode === 'bundle' && env.CONTENT_CLAUDE_ENABLED === 'true');
  if (useClaude) {
    const settings = configuration(env);
    if (process.env.GITHUB_ACTIONS === 'true' && settings.day !== process.env.RESERVED_DAY) {
      throw new Error('Missing or stale workflow reservation');
    }
    if (!topics.some(t => t.id === id)) throw new Error('Specify a topic ID from content:topics.');
  }
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? local.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? local.NEXT_PUBLIC_SANITY_DATASET;
  if (!projectId || !dataset) throw new Error('Configure NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET.');
  const client = createClient({
    projectId, dataset, useCdn: false, perspective: 'published',
    apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || local.NEXT_PUBLIC_SANITY_API_VERSION || '2025-01-01',
  });
  const posts = await client.fetch<Article[]>(`
    *[_type == "post" && defined(slug.current) && slug.current != ""] | order(slug.current asc) {
      title, "slug": slug.current, category, tags, excerpt, body
    }
  `);
  if (mode === 'bundle') {
    const topic = topics.find(t => t.id === id);
    if (!topic) throw new Error('Unknown topic');
    const markdown = report('brief', posts, topic.id);
    const analysis = useClaude
      ? await analyze(topic.id, posts, env, join(homedir(), '.jutionck-content', 'claude'))
      : null;
    const directory = '.content-reports';
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, 'brief.md'), markdown + '\n');
    writeFileSync(join(directory, 'brief.json'), JSON.stringify({ topic, analysis }, null, 2) + '\n');
    return;
  }
  if (mode === 'semantic') {
    const root = join(homedir(), '.jutionck-content', 'claude');
    console.log(JSON.stringify(await analyze(id, posts, env, root), null, 2));
    return;
  }
  console.log(report(mode, posts, id));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
