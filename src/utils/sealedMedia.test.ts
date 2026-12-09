import { webcrypto } from 'crypto';
import { TextDecoder as NodeTextDecoder, TextEncoder as NodeTextEncoder } from 'util';
import { deriveSealKey, openSealed, SEAL_SALT, SealError } from './sealedMedia';

// jsdom has neither WebCrypto's subtle nor TextDecoder: borrow Node's
beforeAll(() => {
  Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
  Object.assign(globalThis, { TextEncoder: NodeTextEncoder, TextDecoder: NodeTextDecoder });
  let n = 0;
  (URL as unknown as { createObjectURL: () => string }).createObjectURL = () => `blob:test/${++n}`;
});

const enc = (s: string) => new NodeTextEncoder().encode(s);
const gcm = async (key: Uint8Array, iv: Uint8Array, data: Uint8Array) => {
  const k = await webcrypto.subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt']);
  return new Uint8Array(await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, data));
};
const pbkdf2 = async (core: string) => {
  const base = await webcrypto.subtle.importKey('raw', enc(core), 'PBKDF2', false, ['deriveBits']);
  const salt = Uint8Array.from(Buffer.from(SEAL_SALT, 'base64'));
  return new Uint8Array(await webcrypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, 256));
};

// the same layout scripts/render-aem-real-reel.mjs writes
const seal = async (cores: string[], assets: [string, string, string][]) => {
  const ck = webcrypto.getRandomValues(new Uint8Array(32));
  const bodies = assets.map(([, , text]) => enc(text));
  let off = 0;
  const manifest = enc(JSON.stringify({ v: 1, assets: assets.map(([k, type], i) => { const a = { k, type, off, len: bodies[i].length }; off += bodies[i].length; return a; }) }));
  const len = new Uint8Array(4); new DataView(len.buffer).setUint32(0, manifest.length);
  const plain = Buffer.concat([len, manifest, ...bodies]);
  const wraps: Uint8Array[] = [];
  for (const c of cores) { const iv = webcrypto.getRandomValues(new Uint8Array(12)); wraps.push(Buffer.concat([iv, await gcm(await pbkdf2(c), iv, ck)])); }
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  return Buffer.concat([enc('RDS2'), Uint8Array.of(wraps.length), ...wraps, iv, await gcm(ck, iv, plain)]);
};

const serve = (body: Uint8Array) => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, headers: { get: () => 'application/octet-stream' }, arrayBuffer: async () => body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength) }) as unknown as typeof fetch;
};

describe('sealed media', () => {
  it('opens with either accepted password, typed loosely, into one URL per asset', async () => {
    serve(await seal(['showwork', 'secondpassword'], [['video', 'video/mp4', 'frames'], ['captions', 'text/vtt', 'WEBVTT']]));
    for (const typed of ['#showWork', 'showwork ', ' SecondPassword']) {
      const out = await openSealed('/x.bin', await deriveSealKey(typed));
      expect(Object.keys(out)).toEqual(['video', 'captions']);
    }
  }, 30000);

  it('rejects a wrong password as a key error, not a load error', async () => {
    serve(await seal(['showwork'], [['video', 'video/mp4', 'frames']]));
    await expect(openSealed('/x.bin', await deriveSealKey('nope'))).rejects.toEqual(new SealError('key'));
  }, 30000);

  it('treats an HTML fallback page as a missing file', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, headers: { get: () => 'text/html' }, arrayBuffer: async () => new ArrayBuffer(8) }) as unknown as typeof fetch;
    await expect(openSealed('/x.bin', new Uint8Array(32))).rejects.toEqual(new SealError('missing'));
  });
});
