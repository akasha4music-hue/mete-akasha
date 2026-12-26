import { defineConfig } from 'astro/config';
import { writeFile } from 'node:fs/promises';
import { site } from './src/site';

const csp = [
  "default-src 'self'",
  "img-src 'self' data:",
  "media-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

// Cloudflare reads dist/_headers. Until launch, every page tells search engines to stay away.
const headers = `/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
${site.launched ? '' : '  X-Robots-Tag: noindex, nofollow, noarchive\n'}
/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/loops/*
  Cache-Control: public, max-age=86400

/previews/*
  Cache-Control: public, max-age=86400

/sounds/*
  Cache-Control: public, max-age=86400
`;

export default defineConfig({
  site: site.url,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
  integrations: [
    {
      name: 'cloudflare-headers',
      hooks: {
        'astro:build:done': ({ dir }) => writeFile(new URL('_headers', dir), headers),
      },
    },
  ],
});
