import { CalendarDate, CalendarDateTime } from '@internationalized/date';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { PanneauRoot } from '../root/PanneauRoot';
import { DatePicker } from './DatePicker';

describe('DatePicker', () => {
    it('shows the date in segments, in the order of the locale', () => {
        render(
            <PanneauRoot locale="fr-CA">
                <DatePicker label="Published on" value={new CalendarDate(2026, 10, 15)} />
            </PanneauRoot>,
        );
        const group = screen.getByRole('group', { name: 'Published on' });
        const segments = within(group).getAllByRole('spinbutton');
        expect(segments.map((segment) => segment.textContent)).toEqual(['2026', '10', '15']);
    });

    it('shows its hint under the control, which it describes', () => {
        render(
            <PanneauRoot locale="en-US">
                <DatePicker
                    label="Opens at"
                    granularity="minute"
                    value={new CalendarDateTime(2026, 10, 15, 9, 30)}
                    hint="UTC−4"
                    description="When the doors open."
                />
            </PanneauRoot>,
        );
        const group = screen.getByRole('group', { name: 'Opens at' });
        expect(within(group).queryByText('UTC−4')).toBeNull();
        const [month] = within(group).getAllByRole('spinbutton');
        expect(month).toHaveAccessibleDescription(/UTC−4/);
        expect(month).toHaveAccessibleDescription(/When the doors open\./);
    });

    it('fills the date with a shortcut, without opening the calendar', async () => {
        const onChange = vi.fn();
        render(
            <PanneauRoot locale="en-US">
                <DatePicker
                    label="Ends on"
                    onChange={onChange}
                    shortcuts={[{ label: 'Next year', value: new CalendarDate(2027, 10, 15) }]}
                />
            </PanneauRoot>,
        );
        const shortcuts = screen.getByRole('group', { name: 'Shortcuts' });
        await userEvent.click(within(shortcuts).getByRole('button', { name: 'Next year' }));
        expect(onChange).toHaveBeenLastCalledWith(new CalendarDate(2027, 10, 15));
        expect(screen.queryByRole('dialog')).toBeNull();
        const group = screen.getByRole('group', { name: 'Ends on' });
        expect(
            within(group)
                .getAllByRole('spinbutton')
                .map((segment) => segment.textContent),
        ).toEqual(['10', '15', '2027']);
    });

    it('picks a date in the calendar', async () => {
        const onChange = vi.fn();
        render(
            <PanneauRoot locale="en-US">
                <DatePicker
                    label="Published on"
                    defaultValue={new CalendarDate(2026, 10, 15)}
                    onChange={onChange}
                />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: /Calendar/ }));
        const grid = await screen.findByRole('grid');
        await userEvent.click(within(grid).getByRole('button', { name: /October 20, 2026/ }));
        expect(onChange).toHaveBeenCalledWith(new CalendarDate(2026, 10, 20));
    });

    it('has hours and minutes with a minute granularity', () => {
        render(
            <PanneauRoot locale="fr-CA">
                <DatePicker
                    label="Published at"
                    granularity="minute"
                    hourCycle={24}
                    value={new CalendarDateTime(2026, 10, 15, 9, 30)}
                />
            </PanneauRoot>,
        );
        const segments = within(screen.getByRole('group', { name: 'Published at' }))
            .getAllByRole('spinbutton')
            .map((segment) => segment.textContent);
        expect(segments).toEqual(['2026', '10', '15', '9', '30']);
    });

    it('picks a day and a time in the calendar of a date and time', async () => {
        const onChange = vi.fn();
        render(
            <PanneauRoot locale="en-US">
                <DatePicker
                    label="Published at"
                    granularity="minute"
                    defaultValue={new CalendarDateTime(2026, 10, 15, 9, 30)}
                    onChange={onChange}
                />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: /Calendar/ }));
        const dialog = await screen.findByRole('dialog');
        await userEvent.click(within(dialog).getByRole('button', { name: /October 20, 2026/ }));
        expect(onChange).toHaveBeenLastCalledWith(new CalendarDateTime(2026, 10, 20, 9, 30));
        // The calendar stays open, for the time
        const time = within(dialog).getByRole('group', { name: 'Time' });
        const [hour] = within(time).getAllByRole('spinbutton');
        await userEvent.click(hour as HTMLElement);
        await userEvent.keyboard('11');
        expect(onChange).toHaveBeenLastCalledWith(new CalendarDateTime(2026, 10, 20, 11, 30));
    });

    it('closes the calendar of a date and time with its Done button, keeping the value', async () => {
        const onChange = vi.fn();
        render(
            <PanneauRoot locale="en-US">
                <DatePicker
                    label="Published at"
                    granularity="minute"
                    defaultValue={new CalendarDateTime(2026, 10, 15, 9, 30)}
                    onChange={onChange}
                />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: /Calendar/ }));
        const dialog = await screen.findByRole('dialog');
        await userEvent.click(within(dialog).getByRole('button', { name: /October 20, 2026/ }));
        const [hour] = within(dialog).getAllByRole('spinbutton');
        await userEvent.click(hour as HTMLElement);
        await userEvent.keyboard('11');
        await userEvent.click(within(dialog).getByRole('button', { name: 'Done' }));
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(onChange).toHaveBeenLastCalledWith(new CalendarDateTime(2026, 10, 20, 11, 30));
        const field = screen.getByRole('group', { name: 'Published at' });
        await waitFor(() => expect(field).toContainElement(document.activeElement as HTMLElement));
    });

    it('has no Done button in the calendar of a date alone', async () => {
        render(
            <PanneauRoot locale="en-US">
                <DatePicker label="Published on" />
            </PanneauRoot>,
        );
        await userEvent.click(screen.getByRole('button', { name: /Calendar/ }));
        const dialog = await screen.findByRole('dialog');
        expect(within(dialog).queryByRole('button', { name: 'Done' })).toBeNull();
    });

    it('shows content at the end of its control', () => {
        render(<DatePicker label="Published on" end={<span>Eastern Time</span>} />);
        const group = screen.getByRole('group', { name: 'Published on' });
        expect(within(group).getByText('Eastern Time')).toBeInTheDocument();
    });

    it('shows its errors', () => {
        render(<DatePicker label="Published on" errors={['Too early.']} />);
        expect(screen.getByText('Too early.')).toBeInTheDocument();
    });

    it('marks its box as read-only, without the button of the calendar', async () => {
        const onChange = vi.fn();
        render(
            <PanneauRoot locale="en-US">
                <DatePicker
                    label="Cancelled at"
                    granularity="minute"
                    value={new CalendarDateTime(2026, 10, 15, 9, 30)}
                    onChange={onChange}
                    isReadOnly
                />
            </PanneauRoot>,
        );
        const group = screen.getByRole('group', { name: 'Cancelled at' });
        expect(group).toHaveAttribute('data-readonly', 'true');
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        const [month] = within(group).getAllByRole('spinbutton');
        expect(month).toHaveAttribute('aria-readonly', 'true');
        await userEvent.click(month as Element);
        await userEvent.keyboard('{ArrowUp}5');
        expect(onChange).not.toHaveBeenCalled();
    });
});
