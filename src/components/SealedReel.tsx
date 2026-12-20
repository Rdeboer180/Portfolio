import React, { useEffect, useState } from 'react';
import LoopVideo from './LoopVideo';
import { openSealed, SEAL_KEY_EVENT, storedSealKey, type SealedAssets } from '../utils/sealedMedia';

type Reel = { src: string; poster: string; alt: string; caption?: string; captions?: string };

/**
 * A reel cut from the real file, sealed. Like every protected study's media it
 * is not shown while locked. Unlocked, it opens in the browser with the key the
 * password left on this device (utils/sealedMedia.ts); where it can't (no
 * WebCrypto, the file didn't load) the public cut plays instead.
 *
 * `overview` frames it the way ProjectOverview frames a reel (a silent loop),
 * `study` the way CaseStudyPage does (a player with controls).
 */
const SealedReel: React.FC<{ reel: Reel; sealed: { src: string; alt: string; caption?: string }; locked: boolean; variant?: 'study' | 'overview' }> = ({ reel, sealed, locked, variant = 'study' }) => {
  const [assets, setAssets] = useState<SealedAssets | null>(null);

  useEffect(() => {
    if (locked) return undefined;
    let live = true;
    const tryStored = () => {
      const key = storedSealKey();
      if (!key) return;
      openSealed(sealed.src, key)
        .then((a) => { if (live) setAssets(a); })
        .catch(() => { /* the public cut keeps playing */ });
    };
    tryStored();
    window.addEventListener(SEAL_KEY_EVENT, tryStored);
    return () => { live = false; window.removeEventListener(SEAL_KEY_EVENT, tryStored); };
  }, [locked, sealed.src]);

  useEffect(() => () => { if (assets) Object.values(assets).forEach((u) => URL.revokeObjectURL(u)); }, [assets]);

  const opened = !locked && assets ? assets : null;
  const src = opened ? opened.video : reel.src;
  const poster = opened ? opened.poster : reel.poster;
  const captions = opened ? opened.captions : reel.captions;
  const alt = opened ? sealed.alt : reel.alt;
  const caption = opened ? sealed.caption : reel.caption;

  if (locked) return null;

  if (variant === 'overview') {
    return (
      <figure className="project-overview__reel">
        <div className="project-overview__reel-frame">
          <LoopVideo key={src} src={src} poster={poster} label={alt} captions={captions} />
        </div>
        {caption && <figcaption>{caption}</figcaption>}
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
    </figure>
  );
};

export default SealedReel;
