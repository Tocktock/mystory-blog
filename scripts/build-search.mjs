import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { close, createIndex } from 'pagefind';

// Pagefind 1.6 evicts a failed index download, then swallows its error in
// loadChunk. That makes an incomplete index indistinguishable from real matches.
// Let both runtimes reject the query. Remove this adapter when Pagefind does.
function propagateIndexErrors(file) {
  const source = new TextDecoder().decode(file.content);
  const load = '"load_index_chunk"))';
  const swallowed = load + '.catch(()=>{})';
  if (source.split(swallowed).length !== 2) {
    throw new Error(`Review Pagefind's index error handling in ${file.path} before upgrading.`);
  }
  file.content = new TextEncoder().encode(source.replace(swallowed, load));
}

function checked(response) {
  if (response.errors.length) throw new Error(response.errors.join('\n'));
  return response;
}

try {
  const { index } = checked(await createIndex({ forceLanguage: 'ko' }));
  checked(await index.addDirectory({ path: 'dist' }));
  const { files } = checked(await index.getFiles());
  for (const name of ['pagefind.js', 'pagefind-worker.js']) {
    const file = files.find((item) => item.path === name);
    if (!file) throw new Error(`Missing Pagefind runtime: ${name}`);
    propagateIndexErrors(file);
  }

  for (const file of files) {
    const path = join('dist/pagefind', file.path);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, file.content);
  }
} finally {
  await close();
}
