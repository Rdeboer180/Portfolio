// ============================================
// Sealed media: files only the password opens
// ============================================
//
// unlock.ts is a courtesy gate: a "protected" file is still a plain public URL.
// Media that shows an employer's real components can't ship that way, so it
// ships sealed instead: AES-256-GCM, with the content key wrapped once per
// accepted password (scripts/render-aem-real-reel.mjs writes the file). The
// browser derives a key from the typed password's core, the same derivation
// /lab/ uses, keeps it on this device, and opens the file into blob URLs.
//
// Limits, plainly: the shareable password is handed to recruiters and appears in
// the repo, so this keeps the media off a public URL, out of crawlers and out of
// anyone's casual reach. It does not hide it from someone who reads the source.

import { passwordCore, SEAL_KEY_STORE } from './unlock';

/** Public, and fixed: every sealed file wraps its key under this salt. */
export const SEAL_SALT = 'pKTPA4rG8+4fOM4ZoLM9hg==';
const ITERATIONS = 250000;
const STORE_KEY = SEAL_KEY_STORE;
/** Fired on window when a key is stored, so a sealed player already on screen can open. */
export const SEAL_KEY_EVENT = 'rd-seal-key';

const fromB64 = (s: string): Uint8Array => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const toB64 = (u: Uint8Array): string => btoa(String.fromCharCode(...Array.from(u)));

/** PBKDF2-SHA256 over the password's core: 32 bytes of key material. */
export const deriveSealKey = async (password: string): Promise<Uint8Array> => {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(passwordCore(password)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: fromB64(SEAL_SALT), iterations: ITERATIONS, hash: 'SHA-256' }, base, 256);
  return new Uint8Array(bits);
};

export const storedSealKey = (): Uint8Array | null => {
  try {
    const v = localStorage.getItem(STORE_KEY);
    return v ? fromB64(v) : null;
  } catch {
    return null;
  }
};

export const rememberSealKey = (key: Uint8Array): void => {
  try {
    localStorage.setItem(STORE_KEY, toB64(key));
  } catch {
    /* private mode: the key lasts as long as the page */
  }
  window.dispatchEvent(new Event(SEAL_KEY_EVENT));
};

/** Derive and keep the key for a password the gate has just accepted. Never throws. */
export const rememberSealKeyFor = async (password: string): Promise<void> => {
  try {
    rememberSealKey(await deriveSealKey(password));
  } catch {
    /* no WebCrypto (an http origin): sealed media falls back to its public version */
  }
};

const gcm = async (key: Uint8Array, iv: Uint8Array, data: Uint8Array): Promise<Uint8Array> => {
  const k = await crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['decrypt']);
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, k, data));
};

export type SealedAssets = Record<string, string>;
export class SealError extends Error {
  constructor(public reason: 'missing' | 'key') { super(reason); }
}

/**
 * Fetch a sealed file and open it with the key: one object URL per asset, by
 * name ("video", "poster", "captions"). Rejects with SealError('key') when the
 * key opens none of the file's wraps, SealError('missing') when the file
 * doesn't load.
 */
export const openSealed = async (url: string, key: Uint8Array): Promise<SealedAssets> => {
  const res = await fetch(url);
  if (!res.ok || /html/i.test(res.headers.get('content-type') || '')) throw new SealError('missing');
  const buf = new Uint8Array(await res.arrayBuffer());
  if (new TextDecoder().decode(buf.subarray(0, 4)) !== 'RDS2') throw new SealError('missing');
  const n = buf[4];
  let at = 5;
  let contentKey: Uint8Array | null = null;
  for (let i = 0; i < n; i++, at += 60) {
    if (contentKey) continue;
    try {
      contentKey = await gcm(key, buf.subarray(at, at + 12), buf.subarray(at + 12, at + 60));
    } catch {
      /* not this password's wrap */
    }
  }
  if (!contentKey) throw new SealError('key');
  const plain = await gcm(contentKey, buf.subarray(at, at + 12), buf.subarray(at + 12));
  const len = new DataView(plain.buffer, plain.byteOffset).getUint32(0);
  const manifest = JSON.parse(new TextDecoder().decode(plain.subarray(4, 4 + len))) as {
    assets: { k: string; type: string; off: number; len: number }[];
  };
  const base = 4 + len;
  const out: SealedAssets = {};
  for (const a of manifest.assets) {
    out[a.k] = URL.createObjectURL(new Blob([plain.subarray(base + a.off, base + a.off + a.len)], { type: a.type }));
  }
  return out;
};
