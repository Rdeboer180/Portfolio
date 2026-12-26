import { useEffect } from 'react';

// Safari doesn't focus a button or link when it is clicked with a mouse; every
// other browser does. An overlay returns focus to whatever had it when it
// opened, so in Safari closing one sent the reader to the top of the page.
// One listener here gives every overlay the opener, in the binder's shadow root
// too. Where the browser has already focused the control, this does nothing.
export function useFocusOnPress() {
  useEffect(() => {
    const press = (event: MouseEvent) => {
      const hit = event.composedPath()[0];
      const control = hit instanceof Element ? hit.closest<HTMLElement>('button, a[href], summary') : null;
      if (!control || (control.getRootNode() as Document | ShadowRoot).activeElement === control) return;
      control.focus({ preventScroll: true });
    };
    document.addEventListener('click', press, true);
    return () => document.removeEventListener('click', press, true);
  }, []);
}
