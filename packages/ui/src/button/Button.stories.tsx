import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowRight, Plus, Trash } from 'lucide-react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { Container } from '../container/Container';
import { ThemeScope } from '../root/ThemeScope';
import { Button } from './Button';
import { LinkButton } from './LinkButton';

const meta = {
    title: 'UI/Button',
    component: Button,
    args: { children: 'Save', onPress: fn() },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Secondary: Story = {
    play: async ({ args, canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole('button', { name: 'Save' }));
        await expect(args.onPress).toHaveBeenCalled();
    },
};

/** Common buttons: an accent action, the neutral default, ghost and danger. See the Tones stories for every tone × appearance. */
export const Variants: Story = {
    render: (args) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <Button {...args} tone="accent" icon={Plus}>
                Create
            </Button>
            <Button {...args}>Cancel</Button>
            <Button {...args} appearance="ghost" iconEnd={ArrowRight}>
                Next
            </Button>
            <Button {...args} tone="danger" icon={Trash}>
                Delete
            </Button>
            <Button {...args} tone="accent" isDisabled>
                Disabled
            </Button>
            <Button {...args} tone="accent" size="sm">
                Small
            </Button>
        </div>
    ),
};

export const TonesAndAppearances: Story = {
    render: (args) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <Button {...args} tone="accent" icon={Plus}>
                Create
            </Button>
            <Button {...args}>Cancel</Button>
            <Button {...args} appearance="ghost" iconEnd={ArrowRight}>
                Next
            </Button>
            <Button {...args} tone="danger" icon={Trash}>
                Delete
            </Button>
            <Button {...args} tone="danger" appearance="outline">
                Remove
            </Button>
            <Button {...args} tone="success" appearance="subtle">
                Approve
            </Button>
        </div>
    ),
};

/** A pending button keeps its size and its name, which assistive technologies announce with it. */
export const Pending: Story = {
    args: { tone: 'accent', isPending: true },
    play: async ({ args, canvasElement }) => {
        const button = within(canvasElement).getByRole('button', { name: 'Save' });
        await expect(button).toHaveAttribute('aria-disabled', 'true');
        await userEvent.click(button);
        await expect(args.onPress).not.toHaveBeenCalled();
    },
};

export const FullWidth: Story = {
    args: { tone: 'accent', fullWidth: true },
};

/**
 * `fullWidth` by breakpoint, like the props of `Stack`: full width in a narrow container (a phone),
 * the width of its content from `md` up. The breakpoints are those of the nearest container.
 */
export const ResponsiveFullWidth: Story = {
    render: () => (
        <div style={{ display: 'grid', gap: '2rem' }}>
            {[
                ['narrow', '30rem'],
                ['wide', '60rem'],
            ].map(([name, width]) => (
                <Container key={name} size="full" flush style={{ maxWidth: width }}>
                    <div style={{ display: 'grid', gap: '0.5rem' }}>
                        <Button
                            data-testid={`${String(name)}-button`}
                            tone="accent"
                            fullWidth={{ base: true, md: false }}
                        >
                            Save
                        </Button>
                        <LinkButton
                            data-testid={`${String(name)}-link`}
                            href="/save"
                            fullWidth={{ base: true, md: false }}
                        >
                            Save
                        </LinkButton>
                    </div>
                </Container>
            ))}
        </div>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const narrow = canvas.getByTestId('narrow-button');
        const wide = canvas.getByTestId('wide-button');
        await expect(narrow.getBoundingClientRect().width).toBe(
            narrow.parentElement?.getBoundingClientRect().width,
        );
        await expect(wide.getBoundingClientRect().width).toBeLessThan(
            (wide.parentElement?.getBoundingClientRect().width ?? 0) / 2,
        );
        const link = canvas.getByTestId('narrow-link');
        await expect(link.getBoundingClientRect().width).toBe(
            link.parentElement?.getBoundingClientRect().width,
        );
        await expect(canvas.getByTestId('wide-link').getBoundingClientRect().width).toBeLessThan(
            (wide.parentElement?.getBoundingClientRect().width ?? 0) / 2,
        );
    },
};

/**
 * A button taller than the others, without a `size`: in a `ThemeScope` with the `touch` density,
 * it gets the control height of touch screens (2.75rem instead of 2.25rem). There is no large size.
 */
export const TouchDensity: Story = {
    render: () => (
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <ThemeScope density="comfortable" style={{ display: 'contents' }}>
                <Button data-testid="regular" tone="accent">
                    Save
                </Button>
            </ThemeScope>
            <ThemeScope density="touch" style={{ display: 'contents' }}>
                <Button data-testid="touch" tone="accent">
                    Save
                </Button>
            </ThemeScope>
        </div>
    ),
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const regular = canvas.getByTestId('regular').getBoundingClientRect().height;
        const touch = canvas.getByTestId('touch').getBoundingClientRect().height;
        await expect(touch).toBeGreaterThan(regular);
        await expect(touch).toBe(44);
    },
};
