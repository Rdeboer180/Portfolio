import { HISTORY } from './history';
import { RYAN_ALLOCATION } from './ryan';
import { NODES } from './trees';

describe('the version history', () => {
  it('adds up to the tree, skill by skill, with nothing left over', () => {
    const sum: Record<string, number> = {};
    HISTORY.forEach((v) => Object.keys(v.points).forEach((id) => {
      expect(NODES[id]).toBeTruthy();
      expect(v.points[id]).toBeGreaterThan(0);
      sum[id] = (sum[id] || 0) + (v.points[id] as number);
    }));
    Object.keys(RYAN_ALLOCATION).forEach((id) => expect([id, sum[id] || 0]).toEqual([id, RYAN_ALLOCATION[id]]));
  });

  it('runs 2, 9, 11, 34, 38, 63, 91', () => {
    let n = 0;
    expect(HISTORY.map((v) => { n += Object.values(v.points).reduce<number>((a, b) => a + (b || 0), 0); return n; }))
      .toEqual([2, 9, 11, 34, 38, 63, 91]);
  });
});
