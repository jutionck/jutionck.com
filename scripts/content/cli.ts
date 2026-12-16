import { homedir } from 'node:os';
import { join } from 'node:path';
import { analyze, configuration, projectSettings } from './claude';
import { topics } from './topics';
import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { createClient } from '@sanity/client';
import { report, type Article } from './report';

async function main() {
  const [mode, id] = process.argv.slice(2);
  const local = existsSync('.env.local') ? parseEnv(readFileSync('.env.local', 'utf8')) : {};
  const env = projectSettings(local, process.env);
  if (mode === 'semantic') {
    configuration(env);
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
