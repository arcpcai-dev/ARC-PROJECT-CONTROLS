// Runs on Vercel. Shows the dashboard at www.arcprojectcontrols.com/signin and the pages behind it.
// The dashboard writes its current address to NOW every minute (5 Schedule Dashboard/source/cloud.py).
const NOW = 'https://khogsserryganfopedix.supabase.co/storage/v1/object/public/arc-address/now.json';
const TUNNEL = /^https:\/\/(?!api\.)[a-z0-9-]+\.trycloudflare\.com\/$/;
const STALE = 5 * 60; // seconds without a word from the dashboard before visitors see the offline page

export const config = {
  matcher: ['/signin', '/signout', '/password', '/projects', '/accounts', '/learning', '/new', '/files/:path*', '/p/:path*', '/api/:path*', '/site/:path*'],
};

let last = { url: '', at: 0, read: 0 };

async function address() {
  const now = Date.now() / 1000;
  if (now - last.read > 10) {
    try {
      const r = await fetch(`${NOW}?t=${Math.floor(now)}`, { cache: 'no-store', signal: AbortSignal.timeout(4000) });
      const j = r.ok ? await r.json() : null;
      if (j && TUNNEL.test(j.url)) last = { url: j.url, at: j.at, read: now };
    } catch { /* keep the last known address */ }
  }
  return now - last.at < STALE ? last.url : '';
}

const OFFLINE = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Dashboard offline | ARC</title><link rel="icon" href="/assets/icon.png">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400&family=Montserrat:wght@400;600&display=swap">
<style>body{margin:0;min-height:100svh;display:grid;align-content:center;justify-items:start;gap:22px;padding:32px max(24px,calc(50vw - 340px));box-sizing:border-box;background:#071321;color:#F2EEE5;font:400 1.0625rem/1.6 Montserrat,sans-serif}
img{height:48px;margin-bottom:16px}h1{margin:0;text-wrap:balance;font:400 clamp(2.2rem,6vw,3.6rem)/1.08 "Playfair Display",Georgia,serif;letter-spacing:-.02em}p{margin:0;max-width:46ch;color:rgba(242,238,229,.76)}
a{display:inline-flex;align-items:center;min-height:52px;padding:0 26px;margin-top:10px;border-radius:3px;background:#C6A15B;color:#071321;font-weight:600;text-decoration:none}a:hover{background:#E3C98F}a:focus-visible{outline:2px solid #F2EEE5;outline-offset:3px}</style></head>
<body><img src="/assets/arc-mark.png" alt="ARC Project Controls"><h1>The dashboard is offline right now</h1><p>Please try again in a few minutes. Your projects and sign-in are safe.</p><a href="/">Back to the website</a></body></html>`;

export default async function middleware(request) {
  const { pathname, search } = new URL(request.url);
  const to = await address();
  if (to) return new Response(null, { headers: { 'x-middleware-rewrite': to + pathname.slice(1) + search } });
  const headers = { 'Cache-Control': 'no-store', 'Retry-After': '120' };
  return pathname.includes('/api/')
    ? Response.json({ error: 'The dashboard is offline right now. Try again in a few minutes.' }, { status: 503, headers })
    : new Response(OFFLINE, { status: 503, headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' } });
}
