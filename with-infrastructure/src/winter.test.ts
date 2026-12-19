import { describe, expect, it } from 'vitest';
import { CAT_FRAMES, CAT_GRID_SIZE, CAT_PALETTE, getSwoopPoint } from './winter';

describe('пиксельный спрайт кота', () => {
  it('все кадры имеют ровную сетку 16x16 и только известные цвета палитры', () => {
    Object.values(CAT_FRAMES).forEach((rows) => {
      expect(rows).toHaveLength(CAT_GRID_SIZE);
      rows.forEach((row) => {
        expect(row).toHaveLength(CAT_GRID_SIZE);
        for (const symbol of row) {
          if (symbol !== '.') {
            expect(CAT_PALETTE[symbol]).toBeDefined();
          }
        }
      });
    });
  });
});

describe('getSwoopPoint', () => {
  it('возвращает крайние точки при t = 0 и t = 1 и середину провиса при t = 0.5', () => {
    const start = { x: 0, y: 10 };
    const control = { x: 100, y: 70 };
    const end = { x: 200, y: 10 };

    expect(getSwoopPoint(start, control, end, 0)).toEqual(start);
    expect(getSwoopPoint(start, control, end, 1)).toEqual(end);
    expect(getSwoopPoint(start, control, end, 0.5)).toEqual({ x: 100, y: 40 });
  });
});
