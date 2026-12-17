import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Plus } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './Button';

describe('Button', () => {
    it('calls onPress when clicked', async () => {
        const onPress = vi.fn();
        render(<Button onPress={onPress}>Save</Button>);
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        expect(onPress).toHaveBeenCalledTimes(1);
    });

    it('gives the keys of its shortcut to assistive technologies', async () => {
        const onPress = vi.fn();
        render(
            <Button aria-keyshortcuts="Control+Enter" onPress={onPress}>
                Save
            </Button>,
        );
        const button = screen.getByRole('button', { name: 'Save' });
        expect(button).toHaveAttribute('aria-keyshortcuts', 'Control+Enter');
        await userEvent.click(button);
        expect(onPress).toHaveBeenCalledTimes(1);
    });

    it('renders its icon as decorative', () => {
        const { container } = render(<Button icon={Plus}>Add</Button>);
        expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
        expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    });

    it('ignores presses while pending, and shows a spinner', async () => {
        const onPress = vi.fn();
        render(
            <Button isPending onPress={onPress}>
                Save
            </Button>,
        );
        await userEvent.click(screen.getByRole('button'));
        expect(onPress).not.toHaveBeenCalled();
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('does not press when disabled', async () => {
        const onPress = vi.fn();
        render(
            <Button isDisabled onPress={onPress}>
                Save
            </Button>,
        );
        await userEvent.click(screen.getByRole('button'));
        expect(onPress).not.toHaveBeenCalled();
    });

    it('adds its class names', () => {
        render(<Button className="custom">Save</Button>);
        expect(screen.getByRole('button')).toHaveClass('custom');
    });

    it('keeps a boolean fullWidth as it was, without variables', () => {
        render(<Button fullWidth>Save</Button>);
        const button = screen.getByRole('button');
        expect(button.getAttribute('style')).toBeNull();
        expect(button.className).toMatch(/fullWidth/);
    });

    it('sets a variable for each breakpoint of a responsive fullWidth', () => {
        render(<Button fullWidth={{ base: true, md: false }}>Save</Button>);
        const button = screen.getByRole('button');
        expect(button.style.getPropertyValue('--_panneau-button-full-width-base')).toBe('1');
        expect(button.style.getPropertyValue('--_panneau-button-full-width-md')).toBe('0');
        expect(button.style.getPropertyValue('--_panneau-button-full-width-sm')).toBe('');
    });

    it('keeps its own style next to the variables', () => {
        render(
            <Button fullWidth={{ base: true }} style={{ color: 'red' }}>
                Save
            </Button>,
        );
        const button = screen.getByRole('button');
        expect(button.style.color).toBe('red');
        expect(button.style.getPropertyValue('--_panneau-button-full-width-base')).toBe('1');
    });
});
