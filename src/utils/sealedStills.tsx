// ============================================
// Sealed stills: the study's figures on the real file
// ============================================
//
// A study's figures ship redrawn, like its public reel. Their real-file versions
// ship in one sealed file (scripts/render-aem-real-reel.mjs, STILL_SET=1), one
// asset per figure, named after the public file ("01-skill-and-specs" for
// .../01-skill-and-specs.jpg). Once this device holds the key the password left
// (utils/sealedMedia.ts), each figure swaps to its real version; without it, or
// if the file won't open, the redrawn figure stays.

import React, { createContext, useContext, useEffect, useState } from 'react';
import { openSealed, SEAL_KEY_EVENT, storedSealKey, type SealedAssets } from './sealedMedia';

const SealedStills = createContext<SealedAssets | null>(null);

export const SealedStillsProvider: React.FC<{ src?: string; children: React.ReactNode }> = ({ src, children }) => {
  const [assets, setAssets] = useState<SealedAssets | null>(null);
  useEffect(() => {
    if (!src) return undefined;
    let live = true;
    const tryStored = () => {
      const key = storedSealKey();
      if (key) openSealed(src, key).then((a) => { if (live) setAssets(a); }).catch(() => { /* the redrawn figures stay */ });
    };
    tryStored();
    window.addEventListener(SEAL_KEY_EVENT, tryStored);
    return () => { live = false; window.removeEventListener(SEAL_KEY_EVENT, tryStored); };
  }, [src]);
  useEffect(() => () => { if (assets) Object.values(assets).forEach((u) => URL.revokeObjectURL(u)); }, [assets]);
  return <SealedStills.Provider value={assets}>{children}</SealedStills.Provider>;
};

/** The real-file version of a public figure, when it has one and it is open. */
export const useSealedStill = (src?: string): string | undefined => {
  const assets = useContext(SealedStills);
  if (!assets || !src) return undefined;
  const name = src.split('/').pop()?.replace(/\.[a-z0-9]+$/i, '');
  return name ? assets[name] : undefined;
};
