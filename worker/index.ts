/**
 * Pages and pictures are served directly by Cloudflare. This code only runs for the films and
 * music previews: iPhones and Safari ask for media in pieces ("Range"), so it answers in pieces.
 * The enquiry form and email list will be added here later, under /api/.
 */
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const range = request.headers.get('Range');
    const whole = new Headers(request.headers);
    whole.delete('Range');
    const asset = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers: whole }));

    const headers = new Headers(asset.headers);
    if (asset.ok) headers.set('Accept-Ranges', 'bytes');
    const plain = () => new Response(asset.body, { status: asset.status, headers });
    if (!range || request.method !== 'GET' || asset.status !== 200) return plain();

    const asked = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!asked || (!asked[1] && !asked[2])) return plain();

    const file = await asset.arrayBuffer();
    const size = file.byteLength;
    const start = asked[1] ? Number(asked[1]) : Math.max(0, size - Number(asked[2]));
    const end = asked[1] && asked[2] ? Math.min(Number(asked[2]), size - 1) : size - 1;
    if (start > end || start >= size) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    headers.set('Content-Length', String(end - start + 1));
    return new Response(file.slice(start, end + 1), { status: 206, headers });
  },
};
