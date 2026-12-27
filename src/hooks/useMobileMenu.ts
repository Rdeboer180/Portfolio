import { useEffect, useRef, useState } from 'react';

export function useMobileMenu() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia('(min-width: 641px)');
    const closeWhenWide = () => {
      if (wide.matches) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();   // the menu closes first, not the panel under it
      setOpen(false);
      toggle.current?.focus({ preventScroll: true });
    };
    closeWhenWide();
    wide.addEventListener('change', closeWhenWide);
    window.addEventListener('keydown', onKey);
    return () => {
      wide.removeEventListener('change', closeWhenWide);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return { open, setOpen, toggle };
}
