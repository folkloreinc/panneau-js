import { screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { renderList } from '../__fixtures__/render';
import type { DisplayEntry } from '../types';
import { builtInDisplays } from './displays';

// The code of the phone display doesn't load: a page older than the files on the server
vi.mock('./TelDisplay', () => {
    throw new Error('Failed to fetch dynamically imported module');
});

it('shows a phone number as text when the code of its display does not load', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const Display = builtInDisplays['tel'] as DisplayEntry;
    renderList(
        <div data-testid="cell">
            <Display
                value="+15145550199"
                item={{ id: '1' }}
                column={{ id: 'value' }}
                field={null}
            />
        </div>,
    );
    await waitFor(() => expect(errors).toHaveBeenCalled());
    expect(screen.getByTestId('cell').textContent).toBe('+15145550199');
});
