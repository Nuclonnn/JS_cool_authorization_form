import { describe, expect, it } from 'vitest';
import { CAT_FRAMES, CAT_GRID_SIZE, CAT_PALETTE, getSwoopPoint, initGarland } from './winter';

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

describe('initGarland', () => {
  it('рендерит SVG-гирлянду, разбивает лампочку по клику и очищает DOM при размонтировании', () => {
    document.body.innerHTML = '<div id="garland"></div><div id="fx-layer"></div>';

    const cleanup = initGarland();
    const firstBulb = document.querySelector<SVGGElement>('.bulb-node');
    expect(firstBulb).not.toBeNull();

    firstBulb?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(firstBulb).toHaveClass('is-broken');

    cleanup();
    expect(document.querySelector('#garland')?.innerHTML).toBe('');
    document.body.innerHTML = '';
  });
});
