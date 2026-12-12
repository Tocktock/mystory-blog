import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { LinkChecker } from 'linkinator';
import { Agent, setGlobalDispatcher } from 'undici';

const REPORT_PATH = resolve(process.cwd(), '.reports/linkinator/report.json');
const LINKS_TO_SKIP = [
  // This audit protects generated local routes and assets. Historical posts contain
  // localhost examples and external citations that are validated separately.
  '^https?://(?!127\\.0\\.0\\.1:4321(?:/|$)).*',
];

async function run() {
  // Linkinator starts recursive fetches before they enter its queue. Bound the
  // connections to the local preview server in this audit process instead.
  setGlobalDispatcher(new Agent({ connections: 8 }));
  const checker = new LinkChecker();

  const result = await checker.check({
    path: 'http://127.0.0.1:4321',
    recurse: true,
    linksToSkip: LINKS_TO_SKIP,
  });

  await writeFile(REPORT_PATH, JSON.stringify(result, null, 2), 'utf8');

  const brokenLinks = result.links.filter((link) => link.state === 'BROKEN');

  if (brokenLinks.length > 0) {
    console.error('[audit] Broken links found:');
    for (const link of brokenLinks) {
      console.error(` - ${link.url} (${link.status || 'no status'})`);
    }
    process.exitCode = 1;
  } else {
    console.log('[audit] Link check passed - no broken links detected.');
  }
}

await run().catch((error) => {
  console.error('[audit] Link check failed:', error);
  process.exitCode = 1;
});
