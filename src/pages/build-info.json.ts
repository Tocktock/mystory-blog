import type { APIRoute } from 'astro';
import { commitSha } from '../utils/buildIdentity.mjs';

export const prerender = true;

const ALLOWED_ENVIRONMENTS = new Set(['production', 'preview', 'development']);

function resolveEnvironment(): string {
  const environment = process.env.VERCEL_ENV?.trim().toLowerCase();
  return environment && ALLOWED_ENVIRONMENTS.has(environment) ? environment : 'local';
}

const buildInfo = Object.freeze({
  commitSha,
  environment: resolveEnvironment(),
  buildTime: new Date().toISOString(),
});

export const GET: APIRoute = () =>
  new Response(JSON.stringify(buildInfo), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
