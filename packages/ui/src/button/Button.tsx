import type { CSSProperties, ReactNode } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components';

import { Icon, type IconComponent } from '../icon/Icon';
import { type Responsive, responsiveVariables, withVariables } from '../layout/responsive';
import { Spinner } from '../spinner/Spinner';
import { toneClass } from '../theme/toneClass';
import type { Tone } from '../theme/tones';
import { cx } from '../utils/cx';
import styles from './Button.module.css';

/** How a button uses its tone, like Bootstrap's `.btn-*` and `.btn-outline-*`. */
export type ButtonAppearance = 'solid' | 'outline' | 'subtle' | 'ghost';

/**
 * Named variants of `Button`, registered by a theme (`components.button.variants`). Declare them
 * here so that `variant="pill"` type-checks:
 *
 * ```ts
 * declare module '@panneau/ui' {
 *     interface ButtonVariants {
 *         pill: true;
 *     }
 * }
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- extended by projects
export interface ButtonVariants {}

/** The look of a button, shared by `Button` and `LinkButton`. */
export interface ButtonStyleProps {
    /** Defaults to `neutral`. */
    tone?: Tone;
    /** Defaults to `outline` for the neutral tone, and `solid` for the others. */
    appearance?: ButtonAppearance;
    /**
     * A named variant of the theme (`ButtonVariants`), over the tone and the appearance. The
     * aliases of the first alphas (`primary`, `secondary`, `ghost`, `danger`) are gone: give a
     * `tone` and an `appearance` (`npx @panneau/codemods button-variants`).
     */
    variant?: keyof ButtonVariants & string;
    /**
     * `md` by default. There is no larger size: a large button is what the `touch` density gives
     * (a control height of 2.75rem instead of 2.25rem). For one taller button on a desktop, put it
     * in a `ThemeScope` with `density="touch"`.
     */
    size?: 'sm' | 'md';
    /** Icon before the label. */
    icon?: IconComponent;
    /** Icon after the label. */
    iconEnd?: IconComponent;
    /**
     * Takes the full width of its container. Responsive, like the props of `Stack`:
     * `{ base: true, md: false }` is full width on a phone and the width of its content from `md`
     * up (breakpoints of the nearest container).
     */
    fullWidth?: Responsive<boolean>;
}

export interface ButtonProps
    extends ButtonStyleProps, Omit<AriaButtonProps, 'className' | 'style' | 'children'> {
    /** The keys that do what the button does, such as `Control+Enter`. */
    'aria-keyshortcuts'?: string;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
}

/** The class names of a button from its style props, for `Button` and `LinkButton`. */
export function getButtonClassName({
    tone,
    appearance,
    variant,
    size = 'md',
    fullWidth = false,
    className,
}: Pick<ButtonStyleProps, 'tone' | 'appearance' | 'variant' | 'size' | 'fullWidth'> & {
    className?: string | undefined;
}): string {
    const byBreakpoint = typeof fullWidth === 'object';
    const resolvedTone = tone ?? 'neutral';
    const resolvedAppearance = appearance ?? (resolvedTone === 'neutral' ? 'outline' : 'solid');
    return cx(
        'panneau-button',
        styles.button,
        toneClass(resolvedTone),
        styles[resolvedAppearance],
        variant !== undefined && `panneau-button-variant-${variant}`,
        size === 'sm' && styles.sm,
        byBreakpoint ? styles.responsiveWidth : fullWidth && styles.fullWidth,
        className,
    );
}

/** The inline variables that `fullWidth` sets for the container queries of the button. */
export function getButtonStyle(
    fullWidth: ButtonStyleProps['fullWidth'],
    style?: CSSProperties,
): CSSProperties | undefined {
    return typeof fullWidth === 'object'
        ? withVariables(
              [
                  responsiveVariables('button', 'full-width', fullWidth, (full) =>
                      full ? '1' : '0',
                  ),
              ],
              style,
          )
        : style;
}

/** The icons and label of a button. */
export function ButtonContent({
    icon,
    iconEnd,
    size = 'md',
    children,
}: Pick<ButtonStyleProps, 'icon' | 'iconEnd' | 'size'> & { children?: ReactNode }) {
    return (
        <span className={styles.content}>
            {icon !== undefined ? <Icon icon={icon} size={size === 'sm' ? 'sm' : 'md'} /> : null}
            {children}
            {iconEnd !== undefined ? (
                <Icon icon={iconEnd} size={size === 'sm' ? 'sm' : 'md'} />
            ) : null}
        </span>
    );
}

/**
 * A button. With `isPending`, it shows a spinner, keeps its size and focus, and ignores presses
 * while assistive technologies announce the pending state. `aria-keyshortcuts` gives the keys
 * that do what it does.
 */
export function Button({
    tone,
    appearance,
    variant,
    size = 'md',
    icon,
    iconEnd,
    fullWidth = false,
    isPending = false,
    children,
    className,
    style,
    'aria-keyshortcuts': keyShortcuts,
    render,
    ...props
}: ButtonProps) {
    return (
        <AriaButton
            {...props}
            // React Aria leaves `aria-keyshortcuts` out of the button's attributes
            render={
                keyShortcuts === undefined
                    ? render
                    : (domProps, values) => {
                          const withShortcuts = { ...domProps, 'aria-keyshortcuts': keyShortcuts };
                          return render !== undefined ? (
                              render(withShortcuts, values)
                          ) : (
                              <button {...withShortcuts} />
                          );
                      }
            }
            isPending={isPending}
            style={getButtonStyle(fullWidth, style)}
            className={getButtonClassName({
                tone,
                appearance,
                variant,
                size,
                fullWidth,
                className: cx(isPending && styles.pending, className),
            })}
        >
            <ButtonContent icon={icon} iconEnd={iconEnd} size={size}>
                {children}
            </ButtonContent>
            {isPending ? (
                <span className={styles.spinner}>
                    <Spinner size="sm" />
                </span>
            ) : null}
        </AriaButton>
    );
}

export { styles as buttonStyles };
