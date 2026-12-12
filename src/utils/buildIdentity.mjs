// @ts-check
import { execFileSync } from 'node:child_process';
import { env } from 'node:process';

const fullSha = /^[0-9a-f]{40}$/i;

function resolveCommitSha() {
  const environmentSha = env.VERCEL_GIT_COMMIT_SHA?.trim();
  if (environmentSha && fullSha.test(environmentSha)) return environmentSha.toLowerCase();

  try {
    const repositorySha = execFileSync('git', ['rev-parse', 'HEAD'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (fullSha.test(repositorySha)) return repositorySha.toLowerCase();
  } catch {
    // Builds without Git metadata cannot pass an expected-SHA deployment check.
  }
  return 'unknown';
}

export const commitSha = resolveCommitSha();

// The font files are content-hashed after rendering. Use the revision already
// available to the HTML for the stylesheet, keeping unversioned builds out of
// Vercel's immutable /fonts/ cache.
export const fontStylesheet =
  commitSha === 'unknown' ? 'site-fonts.css' : `fonts/site-${commitSha}.css`;
