import { RYAN_ALLOCATION } from '../../data/talent/ryan';
import { houseEase } from './historyMotion';
import {
  ABILITY_ROWS, DRAWING, LATEST, MASTERED, POINTS, SKILLS, nameLines, rankAt, sheetTotal, skillLabel, stackPose, totalAt,
} from './historyTree';

describe('the skill tree drawing', () => {
  it('gives every point one place, and ends on the real tree', () => {
    expect(SKILLS.length).toBe(30);
    expect(POINTS.length).toBe(91);
    SKILLS.forEach((s) => expect([s.id, rankAt(s, LATEST)]).toEqual([s.id, RYAN_ALLOCATION[s.id]]));
    expect([0, 1, 2].map((i) => sheetTotal(i, LATEST))).toEqual([35, 37, 19]);
    expect(totalAt(-1)).toBe(0);
  });

  it('masters six skills, in the order the fifth points landed', () => {
    expect(MASTERED.map((p) => SKILLS[p.skill].id)).toEqual(['typography', 'html', 'cms', 'figma', 'tokens', 'prototyping']);
  });

  it('opens all four abilities, each no earlier than its last point', () => {
    ABILITY_ROWS.forEach((a) => {
      const met = (v: number) => a.recipe.every((r) => rankAt(SKILLS[r.skill], v) >= r.min);
      expect(met(a.opensAt)).toBe(true);
      expect(met(a.opensAt - 1)).toBe(false);
      expect(a.proof.to).toMatch(/^\//);
    });
  });

  it('keeps every stack on its sheet, and long names on two lines', () => {
    (['wide', 'small'] as const).forEach((mode) => {
      const g = DRAWING[mode];
      SKILLS.forEach((s) => {
        expect(g.at[s.i][0]).toBeGreaterThan(g.half);
        expect(g.at[s.i][0]).toBeLessThan(g.width - g.half);
        expect(g.at[s.i][1]).toBeLessThan(g.height);
        expect(nameLines(s, mode).length).toBeLessThan(3);
      });
    });
    const s = SKILLS[0];
    expect(stackPose(s, DRAWING.wide, 5).up).toBe(30);
  });

  it('says a skill, its level and who wrote the code', () => {
    const by = (id: string) => SKILLS.find((s) => s.id === id)!;
    expect(skillLabel(by('typography'), 5)).toBe('Typography, 5 of 5');
    expect(skillLabel(by('typescript'), 3)).toBe('TypeScript, 3 of 5, agent-built');
  });

  it('eases on the house curve: gone at once, a long soft landing', () => {
    expect(houseEase(0)).toBe(0);
    expect(houseEase(1)).toBe(1);
    expect(houseEase(0.2)).toBeGreaterThan(0.4);
    for (let i = 1; i <= 50; i += 1) expect(houseEase(i / 50)).toBeGreaterThanOrEqual(houseEase((i - 1) / 50));
  });
});
