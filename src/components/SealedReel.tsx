import React, { useEffect, useState } from 'react';
import LoopVideo from './LoopVideo';
import '../styles/components/_sealed-reel.scss';
import { deriveSealKey, openSealed, rememberSealKey, SEAL_KEY_EVENT, SealError, storedSealKey, type SealedAssets } from '../utils/sealedMedia';

type Reel = { src: string; poster: string; alt: string; caption?: string; captions?: string };

/**
 * Two versions of one reel. Locked visitors get the public one, redrawn so it
 * shows no internal file. Unlocked visitors get the sealed one, the real
 * components, opened in the browser with the key their password left on this
 * device (utils/sealedMedia.ts). Unlocked somewhere the key wasn't kept (the
 * homepage binder, an earlier visit, another device), the public reel plays
 * with one field under it that opens the real one.
 *
 * `overview` frames it the way ProjectOverview frames a reel (a silent loop),
 * `study` the way CaseStudyPage does (a player with controls).
 */
const SealedReel: React.FC<{ reel: Reel; sealed: { src: string; alt: string; caption?: string }; locked: boolean; variant?: 'study' | 'overview' }> = ({ reel, sealed, locked, variant = 'study' }) => {
  const [assets, setAssets] = useState<SealedAssets | null>(null);
  const [state, setState] = useState<'idle' | 'opening' | 'ask' | 'public'>('idle');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (locked) return undefined;
    let live = true;
    const tryStored = () => {
      const key = storedSealKey();
      if (!key) { setState((s) => (s === 'idle' ? 'ask' : s)); return; }
      setState('opening');
      openSealed(sealed.src, key)
        .then((a) => { if (live) setAssets(a); })
        .catch((e) => { if (live) setState(e instanceof SealError && e.reason === 'key' ? 'ask' : 'public'); });
    };
    tryStored();
    window.addEventListener(SEAL_KEY_EVENT, tryStored);
    return () => { live = false; window.removeEventListener(SEAL_KEY_EVENT, tryStored); };
  }, [locked, sealed.src]);

  useEffect(() => () => { if (assets) Object.values(assets).forEach((u) => URL.revokeObjectURL(u)); }, [assets]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const key = await deriveSealKey(password);
      const a = await openSealed(sealed.src, key);
      rememberSealKey(key);
      setAssets(a);
    } catch (err) {
      setError(err instanceof SealError && err.reason === 'missing' ? "The reel didn't load. Try again in a moment." : "That password didn't open it.");
    }
  };

  const opened = !locked && assets ? assets : null;
  const src = opened ? opened.video : reel.src;
  const poster = opened ? opened.poster : reel.poster;
  const captions = opened ? opened.captions : reel.captions;
  const alt = opened ? sealed.alt : reel.alt;
  const caption = opened ? sealed.caption : reel.caption;

  const form = !locked && !opened && state === 'ask' && (
    <form className="sealed-reel" onSubmit={submit}>
      <label htmlFor="sealed-reel-password">There's a version with the real components. Enter the password to play it.</label>
      <div className="sealed-reel__row">
        <input id="sealed-reel-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="sealed-reel__go">Play it</button>
      </div>
      <p className="sealed-reel__error" role="alert">{error}</p>
    </form>
  );

  if (variant === 'overview') {
    return (
      <figure className="project-overview__reel">
        <div className="project-overview__reel-frame">
          <LoopVideo key={src} src={src} poster={poster} label={alt} captions={captions} />
        </div>
        {caption && <figcaption>{caption}</figcaption>}
        {form}
      </figure>
    );
  }

  return (
    <figure className="cs__featured-image cs__featured-image--video">
      <div className="cs__reel">
        <video key={src} src={src} poster={poster} aria-label={alt} controls playsInline preload={opened ? 'auto' : 'metadata'}>
          {captions && <track kind="captions" src={captions} srcLang="en" label="English" />}
        </video>
      </div>
      {caption && <figcaption className="cs__caption">{caption}</figcaption>}
      {form}
    </figure>
  );
};

export default SealedReel;
