import { site } from '../site';

// Companies that collect pages to train AI systems. Mete's work is not offered for that.
const trainers = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bytespider', 'meta-externalagent', 'Amazonbot', 'cohere-training-data-crawler', 'AI2Bot'];

export const GET = () =>
  new Response(
    [
      ...trainers.map((name) => `User-agent: ${name}`),
      'Disallow: /',
      '',
      '# Before launch each page also carries a "noindex" instruction, which crawlers must be able to read',
      'User-agent: *',
      'Allow: /',
      ...(site.launched ? ['', `Sitemap: ${new URL('/sitemap.xml', site.url)}`] : []),
      '',
    ].join('\n'),
  );
