/**
 * Lands a direct link on its spot once a lazy page has mounted.
 *
 * The browser looks for #p03 while the page is still loading, and App looks one
 * frame after the route changes. A lazy page can miss both, which left the
 * visitor at the top. So the page calls this itself when its parts are in place.
 *
 * Fonts and pictures still move things for a moment, so the spot is made good
 * each time the page changes size, until the visitor scrolls or 2.5s pass.
 */
export function arriveAtHash(): () => void {
  const id = window.location.hash.slice(1);
  const target = id && id !== 'main-content' ? document.getElementById(id) : null;
  if (!target) return () => {};

  let landed = 0;
  const land = () => {
    target.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
    landed = window.scrollY;
  };
  land();

  const watcher = new ResizeObserver(() => {
    if (Math.abs(window.scrollY - landed) > 2) stop();
    else land();
  });
  const timer = setTimeout(() => stop(), 2500);
  const stop = () => { watcher.disconnect(); clearTimeout(timer); };
  watcher.observe(document.body);
  return stop;
}
