// Courtside reminders: a Supabase Edge Function named "remind".
// The database calls it once an hour with the devices that are due. It encrypts one short message for each device and hands it to
// that device's push service (Apple, Google, Mozilla or Microsoft). It has no access to the database.
// It needs one secret, COURTSIDE_PUSH, which accounts/make-keys.html makes for you.
const te = new TextEncoder();
const HOSTS = /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
const un = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const b64 = (u) => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const hkdf = async (salt, ikm, info, len) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), len * 8));

// message encryption for web push (RFC 8291, aes128gcm)
export async function seal(text, p256dh, auth) {
  const ua = un(p256dh), me = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', me.publicKey)), salt = crypto.getRandomValues(new Uint8Array(16));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, me.privateKey, 256));
  const ikm = await hkdf(un(auth), shared, cat(te.encode('WebPush: info\0'), ua, pub), 32);
  const key = await crypto.subtle.importKey('raw', await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(te.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, pub.length]), pub, body);
}
// proof of who is sending (RFC 8292)
export async function token(origin, c, now = Date.now()) {
  const p = un(c.pub), key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: b64(p.slice(1, 33)), y: b64(p.slice(33)), d: c.priv }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const head = b64(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.' + b64(te.encode(JSON.stringify({ aud: origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: c.contact })));
  return `vapid t=${head}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(head)))}, k=${c.pub}`;
}
const same = (a, b) => { const x = te.encode(a || ''), y = te.encode(b); let d = x.length ^ y.length; for (let i = 0; i < y.length; i++) d |= (x[i] || 0) ^ y[i]; return d === 0; };

export async function handle(req, raw, send = fetch) {
  let c; try { c = JSON.parse(atob(raw)); } catch { return new Response('COURTSIDE_PUSH is missing or damaged', { status: 500 }); }
  if (req.method !== 'POST' || !same(req.headers.get('x-courtside'), c.secret)) return new Response('no', { status: 403 });
  const { to = [], site } = await req.json();
  // the same message for everyone, in a form newer iPhones can show by themselves
  const text = JSON.stringify({ web_push: 8030, notification: { title: 'Time for your workout', body: 'About 15 minutes. Tick it off in Courtside when you\u2019re done.', navigate: site } });
  let ok = 0; const tokens = {};
  const one = async (d) => { try { const u = new URL(d.e); if (u.protocol !== 'https:' || !HOSTS.test(u.hostname)) return; tokens[u.origin] ??= token(u.origin, c);
    const r = await send(u.href, { method: 'POST', redirect: 'manual', headers: { TTL: '10800', Urgency: 'normal', Topic: 'workout', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: await tokens[u.origin] }, body: await seal(text, d.k, d.a) });
    if (r.ok) ok++; else console.log(u.hostname, r.status); } catch (e) { console.log('failed', String(e)); } };
  for (let i = 0; i < to.length; i += 20) await Promise.all(to.slice(i, i + 20).map(one));
  return Response.json({ sent: ok, of: to.length });
}
if (typeof Deno !== 'undefined') Deno.serve((req) => handle(req, Deno.env.get('COURTSIDE_PUSH') || ''));
