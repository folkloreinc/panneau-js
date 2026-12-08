import type { PlotPoint } from '../line-chart/geometry';

/**
 * The points of a sparkline, in the coordinates of its drawing (`x` from 0 to 100 left to right, `y`
 * from 0 at the top to 100 at the bottom). The scale spans the values, from the lowest to the
 * highest, so that the progression from one point to the next shows whatever the size of the
 * numbers, even a change that is tiny next to them. Equal values are a flat line: at the bottom at
 * 0, in the middle otherwise. A single value is at the right end.
 */
export function sparklinePoints(values: readonly number[]): PlotPoint[] {
    const low = Math.min(...values);
    const high = Math.max(...values);
    const range = high - low;
    const flat = values.every((value) => value === 0) ? 100 : 50;
    return values.map((value, index) => ({
        x: values.length === 1 ? 100 : (index / (values.length - 1)) * 100,
        y: range > 0 ? 100 - ((value - low) / range) * 100 : flat,
    }));
}
