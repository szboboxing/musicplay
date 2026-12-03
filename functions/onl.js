// 在线音乐音频代理：把第三方音频同源转发，页面的 Web Audio 才能拿到真实频谱（第三方音频不带 CORS 头）
// 只放行白名单域名，避免变成开放代理
const ALLOW = [/(^|\.)kuwo\.cn$/i, /(^|\.)qijieya\.cn$/i];

export async function onRequestGet({ request }) {
  const u = new URL(request.url).searchParams.get('u') || '';
  let target;
  try { target = new URL(u); } catch (e) { return new Response('Bad Request', { status: 400 }); }
  if (target.protocol !== 'https:') return new Response('Bad Request', { status: 400 });
  if (!ALLOW.some(function (re) { return re.test(target.hostname); })) {
    return new Response('Forbidden', { status: 403 });
  }

  const headers = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36' };
  const range = request.headers.get('Range');
  if (range) headers.Range = range;

  let upstream;
  try {
    upstream = await fetch(target.toString(), { headers });
  } catch (e) {
    return new Response('Bad Gateway', { status: 502 });
  }
  if (!upstream.ok && upstream.status !== 206) return new Response('Not Found', { status: 404 });

  const out = new Headers();
  ['content-type', 'content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified']
    .forEach(function (h) {
      const v = upstream.headers.get(h);
      if (v) out.set(h, v);
    });
  out.set('Cache-Control', 'public, max-age=3600');
  return new Response(upstream.body, { status: upstream.status, headers: out });
}
