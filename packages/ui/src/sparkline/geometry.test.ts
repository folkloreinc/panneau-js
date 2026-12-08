import { describe, expect, it } from 'vitest';

import { sparklinePoints } from './geometry';

const ys = (values: readonly number[]) => sparklinePoints(values).map((point) => point.y);

describe('sparklinePoints', () => {
    it('spans the values, from the lowest to the highest', () => {
        expect(ys([10, 25, 40])).toEqual([100, 50, 0]);
        expect(ys([1700, 1650, 1600, 1675])).toEqual([0, 50, 100, 25]);
    });

    it('fills the height with a change that is tiny next to the values', () => {
        expect(ys([196_800, 197_000, 196_900, 197_200])).toEqual([100, 50, 75, 0]);
        expect(ys([999.9, 1000, 1000.1]).map((y) => Math.round(y))).toEqual([100, 50, 0]);
        expect(ys([1000, 1000, 1005, 1000])).toEqual([100, 100, 0, 100]);
    });

    it('draws equal values flat: at the bottom at 0, in the middle otherwise', () => {
        expect(ys([0, 0, 0])).toEqual([100, 100, 100]);
        expect(ys([5, 5])).toEqual([50, 50]);
    });

    it('fills the height for values around 0, and negative values', () => {
        expect(ys([-1, 0, 1])).toEqual([100, 50, 0]);
        expect(ys([0, 0, 3])).toEqual([100, 100, 0]);
        expect(ys([-40, -10])).toEqual([100, 0]);
        expect(ys([-197_000, -197_400])).toEqual([0, 100]);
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
