// Where each history entry was scrolled to when it was left, so Back can
// return a reader to their place. RouteEffects (App.tsx) keeps it.
const positions = new Map<string, number>();
export const saveScroll = (key: string, y: number) => { positions.set(key, y); };
export const savedScroll = (key: string) => positions.get(key);
