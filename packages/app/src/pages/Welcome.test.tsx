import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Welcome, timeOfDay } from './Welcome';

/** A date of the browser's time zone at an hour. */
const at = (hour: number, minute = 0) => new Date(2026, 11, 14, hour, minute);

describe('Welcome', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it('tells the time of day from the hour', () => {
        expect(timeOfDay(at(4, 59))).toBe('night');
        expect(timeOfDay(at(5))).toBe('morning');
        expect(timeOfDay(at(11, 59))).toBe('morning');
        expect(timeOfDay(at(12))).toBe('afternoon');
        expect(timeOfDay(at(17, 59))).toBe('afternoon');
        expect(timeOfDay(at(18))).toBe('evening');
        expect(timeOfDay(at(23, 59))).toBe('evening');
        expect(timeOfDay(at(0))).toBe('night');
    });

    it.each([
        [9, 'Good morning, Ada.'],
        [14, 'Good afternoon, Ada.'],
        [20, 'Good evening, Ada.'],
        [2, 'Hello, Ada.'],
    ])('greets the user by the time of day, at %i h', (hour, text) => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(at(hour));
        render(<Welcome name="Ada" />);
        expect(screen.getByText(text)).toBeInTheDocument();
    });

    it('keeps its greeting while the page stays open', () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(at(11, 59));
        const { rerender } = render(<Welcome name="Ada" />);
        vi.setSystemTime(at(12, 1));
        rerender(<Welcome name="Ada" />);
        expect(screen.getByText('Good morning, Ada.')).toBeInTheDocument();
    });
});
