import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Text } from './Text';

describe('Text', () => {
    it('is a paragraph that inherits its style by default', () => {
        render(<Text>Body</Text>);
        const text = screen.getByText('Body');
        expect(text.nodeName).toBe('P');
        expect(text).toHaveClass('panneau-text');
    });

    it('renders the element asked for', () => {
        render(
            <Text as="span" size="sm" weight="medium" family="mono" muted numeric truncate>
                #1234
            </Text>,
        );
        const text = screen.getByText('#1234');
        expect(text.nodeName).toBe('SPAN');
    });

    it('takes a tone', () => {
        render(<Text tone="danger">Failed</Text>);
        expect(screen.getByText('Failed')).toHaveClass('panneau-tone-danger');
    });
});
