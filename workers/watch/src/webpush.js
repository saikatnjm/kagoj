// Copied from saikatnjm/amardin workers/reminders/src/webpush.js (same author).
// Web Push without any library: the message encryption (RFC 8291, aes128gcm), the VAPID signature
// (RFC 8292) and the check of a Firebase ID token. Only Web Crypto, so the same file runs in a Cloudflare
// Worker and in Node (test/push.test.mjs).
const te = new TextEncoder();
export const b64d = (s) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); s += '='.repeat((4 - (s.length % 4)) % 4); return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
export const b64e = (u8) => btoa(String.fromCharCode(...new Uint8Array(u8))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const cat = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let i = 0; for (const p of parts) { out.set(p, i); i += p.length; } return out; };

async function hkdf(salt, ikm, info, bytes) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, bytes * 8));
}

/** Encrypts `text` for one browser subscription (keys.p256dh, keys.auth). → the request body */
export async function encrypt(p256dh, auth, text) {
  const uaPub = b64d(p256dh), secret = b64d(auth);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const as = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(secret, shared, cat(te.encode('WebPush: info\0'), uaPub, asPub), 32);
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(te.encode(text), new Uint8Array([2]))));
  const head = new Uint8Array(21 + asPub.length);
  head.set(salt, 0); new DataView(head.buffer).setUint32(16, 4096); head[20] = asPub.length; head.set(asPub, 21);
  return cat(head, ct);
}

/** The VAPID JWT for one push service (aud = its origin), signed with the private key (a JWK). */
export async function vapidJwt(privateJwk, aud, sub, now = Date.now()) {
  const enc = (o) => b64e(te.encode(JSON.stringify(o)));
  const unsigned = enc({ typ: 'JWT', alg: 'ES256' }) + '.' + enc({ aud, exp: Math.floor(now / 1000) + 12 * 3600, sub });
  const key = await crypto.subtle.importKey('jwk', privateJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(unsigned));
  return unsigned + '.' + b64e(sig);
}

/** Checks a Firebase ID token. getKeys() → Google's JWK list. → { uid, email } or throws. */
export async function verifyFirebaseToken(token, projectId, getKeys, now = Date.now()) {
  const [h, p, s] = String(token || '').split('.');
  if (!h || !p || !s) throw new Error('bad token');
  const head = JSON.parse(new TextDecoder().decode(b64d(h))), body = JSON.parse(new TextDecoder().decode(b64d(p)));
  if (head.alg !== 'RS256') throw new Error('bad alg');
  const jwk = (await getKeys()).find((k) => k.kid === head.kid);
  if (!jwk) throw new Error('unknown key');
  const key = await crypto.subtle.importKey('jwk', { ...jwk, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64d(s), te.encode(h + '.' + p)))) throw new Error('bad signature');
  const t = Math.floor(now / 1000);
  if (body.aud !== projectId || body.iss !== 'https://securetoken.google.com/' + projectId) throw new Error('wrong project');
  if (!(body.exp > t) || body.iat > t + 300 || !body.sub) throw new Error('expired');
  return { uid: body.sub, email: String(body.email || '').toLowerCase(), verified: body.email_verified === true };
}

// only real push services, so the Worker can't be used to send requests anywhere else
const PUSH_HOSTS = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)$/;
export function okSubscription(sub) {
  try {
    const u = new URL(sub.endpoint);
    return u.protocol === 'https:' && PUSH_HOSTS.test(u.hostname) && sub.endpoint.length < 1000
      && b64d(sub.keys.p256dh).length === 65 && b64d(sub.keys.auth).length === 16;
  } catch { return false; }
}
