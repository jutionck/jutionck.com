import { appendFileSync, writeFileSync } from 'node:fs';
import { nextSlot } from './quota';

async function main() {
  const names: string[] = [];
  const { GH_TOKEN, GITHUB_OUTPUT, GITHUB_REPOSITORY } = process.env;
  if (!GH_TOKEN || !GITHUB_OUTPUT || GITHUB_REPOSITORY !== 'jutionck/jutionck.com') throw new Error('Missing Actions context');
  for (let page = 1; ; page++) {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/actions/artifacts?per_page=100&page=${page}`, {
      headers: { Authorization: 'Bearer ' + GH_TOKEN },
      redirect: 'error', signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('Cannot verify Claude budget');
    const { artifacts, total_count } = await response.json();
    if (!Array.isArray(artifacts) || !Number.isInteger(total_count)) throw new Error('Invalid reservation history');
    for (const artifact of artifacts) names.push(artifact.name);
    if (names.length >= total_count) break;
    if (!artifacts.length) throw new Error('Incomplete reservation history');
  }
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(new Date());
  const slot = nextSlot(day, names);
  writeFileSync('reservation.txt', slot + ' USD 0.02\n', { flag: 'wx' });
  appendFileSync(GITHUB_OUTPUT, 'slot=' + slot + '\nday=' + day + '\n');
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
