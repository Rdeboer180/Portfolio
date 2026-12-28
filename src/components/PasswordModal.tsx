import React, { useState, useEffect, useRef } from 'react';
import { verifyPassword } from '../utils/unlock';
import { rememberSealKeyFor } from '../utils/sealedMedia';
import { reviewHref } from '../utils/reviewRoutes';
import OverlayButton from './OverlayButton';

type Variant = 'case-study' | 'site';

interface PasswordModalProps {
  onUnlock: () => void;
  /** Cancel: close and stay put. Wired to the X and to Escape. */
  onDismiss: () => void;
  /**
   * Declining on purpose, via the secondary button. Distinct from onDismiss
   * because continuing to the locked page is a choice, not a cancel.
   * Falls back to onDismiss when the caller doesn't need the distinction.
   */
  onContinue?: () => void;
  /**
   * 'case-study' — raised from a locked overlay inside one case study.
   * 'site'       — raised once on first load; covers every protected surface.
   */
  variant?: Variant;
  /** The protected study whose link raised the prompt, by its short name: the prompt then speaks for it. */
  study?: string;
}

// The binder's lock dialog is the model (Ryan, 21 October): it names the
// study, says in one sentence why it is locked, and offers the two ways on.
// Both ways are on one screen (28 December 2026): the overview button and the
// password field, with where to find the password beside the field.
// overviewFirst: reading the overview is the primary action (a named study).
type Copy = { title: string; body: string; without: string; overviewFirst?: boolean };
const COPY: Record<Variant, Copy> = {
  'case-study': {
    title: 'These screens are password protected',
    body: 'They include employer or client work. The rest of the study is open.',
    without: 'Keep reading without them',
  },
  site: {
    title: 'See the full case studies',
    body: 'Their screens include employer work. Unlock them once and this device stays unlocked.',
    without: 'Continue without a password',
  },
};
// A named study leads with the door that works for everyone (canvas N1, 10
// November 2026): seven of the twelve studies are locked, so this is most
// visitors' first click on the work. The binder's own dialog reads the same.
const studyCopy = (study: string): Copy => ({
  title: study,
  body: 'The overview is open. Its screens include employer work, so they stay behind a password.',
  without: 'Read the overview',
  overviewFirst: true,
});

const LockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
       strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="10.5" width="16" height="10.5" rx="2" />
    <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
  </svg>
);

const PasswordModal: React.FC<PasswordModalProps> = ({
  onUnlock, onDismiss, onContinue, variant = 'case-study', study,
}) => {
  const decline = onContinue ?? onDismiss;
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const copy = study ? studyCopy(study) : COPY[variant];

  // Store the element that had focus before the modal opened so we can restore it
  const returnFocusRef = useRef<HTMLElement | null>(null);
  // Where focus starts: the overview button for a named study, the field otherwise
  const overviewRef = useRef<HTMLButtonElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  // Container ref for Tab trapping
  const contentRef = useRef<HTMLDivElement>(null);

  // Capture return target, set initial focus, and install Tab trap
  useEffect(() => {
    returnFocusRef.current = document.activeElement as HTMLElement;
    (overviewRef.current ?? fieldRef.current)?.focus();
    return () => {
      returnFocusRef.current?.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll lock. Without it the page keeps scrolling under the overlay — on
  // iOS especially, a flick on the dimmed area moves the article behind a modal
  // that isn't going anywhere, which reads as the modal being broken.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, []);

  // Escape at the document level, not just inside the dialog. The React
  // onKeyDown below only fires while focus is within the modal — click the
  // dimmed backdrop and focus lands on <body>, after which Escape did nothing
  // and the only way out was finding the small X.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onDismiss(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onDismiss]);

  // Tab-trap keydown handler. Escape is handled at the document level above.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return;
    const el = contentRef.current;
    if (!el) return;
    const focusable = Array.from(
      el.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      )
    ).filter((node) => !node.closest('[aria-hidden="true"]'));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (await verifyPassword(password)) {
        setError('');
        // keep the key that opens sealed media (the real-file reels) on this device
        await rememberSealKeyFor(password);
        onUnlock();
      } else {
        setError('That password didn’t open it. Try again.');
        setPassword('');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    }
  };

  return (
    <div className="password-modal">
      {/* Dismiss on backdrop click — the gesture every visitor already tries
          first. Not a focusable control: the X button and Escape are the
          keyboard paths, so exposing this as a second tab stop would only add
          an unlabelled one. */}
      <div className="password-modal__overlay" onClick={onDismiss} />
      <div
        className="password-modal__content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pwd-modal-title"
        ref={contentRef}
        onKeyDown={handleKeyDown}
      >
        <OverlayButton glyph="close" className="overlay-button--corner" onClick={onDismiss} label="Close and keep browsing without the protected work" />

        <span className="password-modal__icon"><LockIcon /></span>
        <h2 id="pwd-modal-title">{copy.title}</h2>
        <p>{copy.body}</p>

        {copy.overviewFirst && (
          <button ref={overviewRef} type="button" className="btn btn--primary btn--md password-modal__overview" onClick={decline}>
            {copy.without}
          </button>
        )}
        <form onSubmit={handleSubmit} className="password-modal__form">
          <div className="password-modal__field">
            <label htmlFor="pwd-field">Password</label>
            {/* A new tab, so the field is still open when they come back with it. */}
            <a href={reviewHref('/resume/')} target="_blank" rel="noopener noreferrer" className="text-link">
              It’s on my résumé <i aria-hidden="true">↗</i><span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <div className="password-modal__row">
            <input
              ref={fieldRef}
              id="pwd-field"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'pwd-error' : undefined}
            />
            <button type="submit" className={`btn ${copy.overviewFirst ? 'btn--secondary' : 'btn--primary'} btn--md`}>
              Unlock
            </button>
          </div>
          {error && <p id="pwd-error" className="password-modal__error" role="alert">{error}</p>}
        </form>
        {!copy.overviewFirst && (
          <p className="password-modal__ask">
            <button type="button" className="password-modal__without" onClick={decline}>{copy.without}</button>
          </p>
        )}
      </div>
    </div>
  );
};

export default PasswordModal;
