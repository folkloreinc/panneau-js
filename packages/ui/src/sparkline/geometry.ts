import type { PlotPoint } from '../line-chart/geometry';

/**
 * The smallest height of the scale of a sparkline, as a share of its largest absolute value: a
 * change smaller than 5% of the numbers draws a line close to flat, as the number beside it says
 * (197,000 that moved by 400 is not a climb from the floor to the ceiling). A change of 5% or more
 * still fills the height.
 */
export const SPARKLINE_MINIMUM_AMPLITUDE = 0.05;

/**
 * The points of a sparkline, in the coordinates of its drawing (`x` from 0 to 100 left to right, `y`
 * from 0 at the top to 100 at the bottom). From the lowest value to the highest, so that the trend
 * shows whatever the size of the numbers, unless they move by less than
 * `SPARKLINE_MINIMUM_AMPLITUDE` of their size: then the scale widens to that around them, and the
 * line stays in the middle, close to flat. Equal values are a flat line: at the bottom at 0, in the
 * middle otherwise. A single value is at the right end.
 */
export function sparklinePoints(values: readonly number[]): PlotPoint[] {
    if (values.length === 0) {
        return [];
    }
    const low = Math.min(...values);
    const high = Math.max(...values);
    const largest = Math.max(Math.abs(low), Math.abs(high));
    const span = Math.max(high - low, largest * SPARKLINE_MINIMUM_AMPLITUDE);
    const middle = (low + high) / 2;
    return values.map((value, index) => ({
        x: values.length === 1 ? 100 : (index / (values.length - 1)) * 100,
        // Every value at 0: no size to widen to, the line lies at the bottom
        y: span > 0 ? 50 - ((value - middle) / span) * 100 : 100,
    }));
}
