import { describe, expect, it } from 'vitest';

import { sparklinePoints } from './geometry';

const ys = (values: readonly number[]) => sparklinePoints(values).map((point) => point.y);
/** How much of the height the line takes, from 0 to 100. */
const amplitude = (values: readonly number[]) => Math.max(...ys(values)) - Math.min(...ys(values));

describe('sparklinePoints', () => {
    it('fills the height with a real change', () => {
        expect(ys([10, 25, 40])).toEqual([100, 50, 0]);
        expect(ys([1700, 1650, 1600, 1675])).toEqual([0, 50, 100, 25]);
    });

    it('stays close to flat, in the middle, when the values barely move', () => {
        const values = [196_800, 197_000, 196_900, 197_200];
        expect(amplitude(values)).toBeLessThan(5);
        for (const y of ys(values)) {
            expect(y).toBeGreaterThan(45);
            expect(y).toBeLessThan(55);
        }
        // Higher values are still higher
        expect(ys(values)[3]).toBeLessThan(ys(values)[0] ?? 0);
    });

    it('widens the scale to 5% of the largest value, and no more', () => {
        // A change of 2.5% of the largest value: half of the height
        expect(amplitude([195, 200])).toBeCloseTo(50);
        // A change of 5%, or more: all of it
        expect(amplitude([190, 200])).toBeCloseTo(100);
        expect(amplitude([200, 300])).toBeCloseTo(100);
    });

    it('draws equal values flat: at the bottom at 0, in the middle otherwise', () => {
        expect(ys([0, 0, 0])).toEqual([100, 100, 100]);
        expect(ys([5, 5])).toEqual([50, 50]);
    });

    it('fills the height for values around 0', () => {
        expect(ys([-1, 0, 1])).toEqual([100, 50, 0]);
        expect(ys([0, 0, 3])).toEqual([100, 100, 0]);
    });

    it('keeps a tiny change around 0 close to flat', () => {
        // Values of opposite signs, sized by the largest: 0.02 is 200% of 0.01, so it fills the height
        expect(ys([-0.01, 0.01])).toEqual([100, 0]);
        expect(amplitude([-1000, -999.5, 1000])).toBeCloseTo(100);
        expect(amplitude([999.9, 1000, 1000.1])).toBeLessThan(1);
    });

    it('draws a spike on a flat series at full height', () => {
        expect(ys([100, 100, 120, 100])).toEqual([100, 100, 0, 100]);
        // A spike of 0.5%: close to flat, the rest of the line below the middle
        const points = ys([1000, 1000, 1005, 1000]);
        expect(amplitude([1000, 1000, 1005, 1000])).toBeCloseTo(10, 0);
        expect(points[0]).toBeCloseTo(55, 0);
    });

    it('works with negative values, by their size', () => {
        expect(ys([-40, -10])).toEqual([100, 0]);
        expect(amplitude([-197_000, -197_400])).toBeLessThan(5);
    });

    it('puts a single value at the right end, in the middle, or at the bottom at 0', () => {
        expect(sparklinePoints([3])).toEqual([{ x: 100, y: 50 }]);
        expect(sparklinePoints([0])).toEqual([{ x: 100, y: 100 }]);
        expect(sparklinePoints([])).toEqual([]);
    });

    it('spreads the values over the width', () => {
        expect(sparklinePoints([1, 2, 3]).map((point) => point.x)).toEqual([0, 50, 100]);
    });
});
