import type { Config } from '@netlify/functions';

export const config: Config = {
  path: '/',
  method: 'GET',
};

export default function quickstart(): Response {
  return new Response(null, {
    status: 302,
    headers: {
      Location: 'https://docs.atomic.dev/getting-started/sherpa-quickstart',
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
    },
  });
}
