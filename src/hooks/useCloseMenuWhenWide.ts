import { useEffect } from 'react';

// The nav menu only exists below $breakpoint-sm (640px). Widening past it
// closes the menu, so it isn't still open when the window narrows again
// (breakpoint pass, 16 Dec 2026). Pass the state setter: it never changes.
export function useCloseMenuWhenWide(open: boolean, setOpen: (open: boolean) => void): void {
  useEffect(() => {
    if (!open) return undefined;
    const wide = window.matchMedia('(min-width: 641px)');
    const onChange = () => { if (wide.matches) setOpen(false); };
    onChange();
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, [open, setOpen]);
}
