import { pressPaper, pressedImages, ridgeLines } from './pressedPaper';

const tile = { paper: 'cool' as const, width: 84, height: 100, lines: 8, top: 0.82, rise: 20 };

test('a skill always presses the same ridges, and its neighbour gets different ones', () => {
  expect(ridgeLines({ ...tile, id: 'storybook' })).toEqual(ridgeLines({ ...tile, id: 'storybook' }));
  expect(ridgeLines({ ...tile, id: 'storybook' })).not.toEqual(ridgeLines({ ...tile, id: 'research' }));
});

test('every ridge crosses the whole card and stays below the words', () => {
  for (const id of ['product', 'systems', 'code', 'tokens', 'motion', 'agent-wrangler']) {
    const lines = ridgeLines({ id, paper: 'steel', width: 294, height: 420, lines: 30, top: 0.72, rise: 118 });
    expect(lines).toHaveLength(30);
    for (const d of lines) {
      const points = d.slice(1).split('L').map((p) => p.split(' ').map(Number));
      expect(points[0][0]).toBeLessThan(0);
      expect(points[points.length - 1][0]).toBeGreaterThanOrEqual(294);
      points.forEach(([, y]) => expect(y).toBeGreaterThan(420 * 0.72 - 118 * 1.35));
    }
  }
});

test('the lit picture is optional', () => {
  const rest = document.createElement('i'), lit = document.createElement('i');
  pressPaper({ ...tile, id: 'cms' }, rest);
  expect(rest.style.backgroundImage).toContain('data:image/svg+xml');
  pressPaper({ ...tile, id: 'cms' }, rest, lit);
  expect(lit.style.backgroundImage).toContain('data:image/svg+xml');
  expect(pressedImages({ ...tile, id: 'cms' }).lit).not.toContain('linearGradient');
});
