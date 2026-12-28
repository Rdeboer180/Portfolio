import React, { useEffect, useRef, useState } from 'react';
import { EMAIL_HREF, SITE } from '../data/site';

// The address itself, with a way to copy it (28 December 2026). "Email me"
// opens a mail app, which plenty of visitors on a work laptop don't have set up.
const CopyEmail: React.FC = () => {
  const address = useRef<HTMLAnchorElement>(null);
  const [status, setStatus] = useState<'' | 'copied' | 'selected'>('');
  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(''), 2400);
    return () => window.clearTimeout(timer);
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setStatus('copied');
    } catch {
      // Copying can be refused, so select the address for the keyboard shortcut.
      const range = document.createRange();
      range.selectNodeContents(address.current!);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setStatus('selected');
    }
  };

  return (
    <p className="copy-email">
      <a ref={address} href={EMAIL_HREF} className="copy-email__address">{SITE.email}</a>
      <button type="button" className="copy-email__button" onClick={copy} aria-label="Copy email address">
        {status === 'copied' ? 'Copied' : 'Copy'}
      </button>
      <span className="sr-only" role="status">
        {status === 'copied' ? 'Email address copied.' : status === 'selected' ? 'Email address selected. Copy it with your keyboard.' : ''}
      </span>
    </p>
  );
};

export default CopyEmail;
