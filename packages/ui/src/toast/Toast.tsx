import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import {
    type CSSProperties,
    type Dispatch,
    type ReactNode,
    type RefObject,
    type SetStateAction,
    createContext,
    use,
    useEffect,
    useRef,
    useState,
} from 'react';
import {
    UNSTABLE_Toast as AriaToast,
    UNSTABLE_ToastContent as AriaToastContent,
    UNSTABLE_ToastQueue as AriaToastQueue,
    UNSTABLE_ToastRegion as AriaToastRegion,
    RouterProvider,
    Text,
} from 'react-aria-components';
import { flushSync } from 'react-dom';

import { Button } from '../button/Button';
import { LinkButton } from '../button/LinkButton';
import { IconButton } from '../icon-button/IconButton';
import { Icon, type IconComponent } from '../icon/Icon';
import { messages } from '../intl/messages';
import { usePanneauIntl } from '../intl/usePanneauIntl';
import { toneClass } from '../theme/toneClass';
import type { Tone } from '../theme/tones';
import { cx } from '../utils/cx';
import { prefersReducedMotion } from '../utils/motion';
import styles from './Toast.module.css';

/**
 * What a toast says: what was done to what ("“Spring contest” saved", "3 entries archived"), and
 * the next step when there is one.
 */
export interface ToastContent {
    title: string;
    description?: string;
    /**
     * Defaults to `neutral`. A success keeps the neutral look with its icon; only `warning` and
     * `danger` color the edge.
     */
    tone?: Tone;
    /**
     * The next step, as a button in the toast that leads to the result ("Open", "Show",
     * "Download") or undoes what was done ("Undo"): `{ label, onAction }`, which closes the toast
     * when it is pressed. Or as a link, `{ label, href }`, that goes through the app's router and
     * that the person can open in a new tab ("Reload the page", "Open my connections"): it closes
     * the toast when it opens in the same tab. `external` opens it in a new tab, without access to
     * the admin, as `LinkButton` does.
     */
    action?: ToastAction;
}

/** The action of a toast: a button that runs `onAction`, or a link to `href`. */
export type ToastAction =
    | { label: string; onAction: () => void; href?: never; external?: never }
    | { label: string; href: string; external?: boolean; onAction?: never };

export interface ToastOptions {
    /**
     * A toast with the key of one already shown replaces it instead of adding another: "Saved"
     * once, however many saves. `show()` returns it.
     */
    key?: string;
    /**
     * Milliseconds before the toast closes by itself, or `null` to keep it until it is closed.
     * Defaults to what the toast holds (`getToastTimeout()`): about 5 seconds, longer for a longer
     * text, about 10 seconds with an action, and none for an error.
     */
    timeout?: number | null;
    onClose?: () => void;
}

export interface Toasts {
    /** Shows a toast. Returns its key: the one given in its options, or a new one. */
    show(content: ToastContent, options?: ToastOptions): string;
    /** Closes a toast by key. */
    close(key: string): void;
}

/** Where toasts show: `bottom` (centered, the default), `bottom-end` or `top-end`. */
export type ToastPlacement = 'bottom' | 'bottom-end' | 'top-end';

/** At most this many toasts show at once: older ones wait for a place. */
export const MAX_VISIBLE_TOASTS = 3;

/** Reading time of a toast without an action: at least 5 seconds, at most 10. */
const MIN_TIMEOUT = 5000;
/** A toast with an action stays about 10 seconds, longer for a longer text. */
const ACTION_TIMEOUT = 10000;
const MAX_TIMEOUT = 15000;
/** About 200 words a minute, plus the time to notice the toast. */
const PER_WORD = 300;
const NOTICE = 2000;

/**
 * How long a toast stays, from what it holds: about 5 seconds, longer for a longer text; about 10
 * seconds with an action, which must be reached in that time (an action to reach later belongs in
 * the page, not in a toast that stays); and `null`, no timeout, for an error the user must read.
 */
export function getToastTimeout(content: ToastContent): number | null {
    if (content.tone === 'danger') {
        return null;
    }
    const words = `${content.title} ${content.description ?? ''} ${content.action?.label ?? ''}`
        .split(/\s+/)
        .filter((word) => word !== '').length;
    const reading = NOTICE + words * PER_WORD;
    return content.action !== undefined
        ? Math.min(Math.max(ACTION_TIMEOUT, reading), MAX_TIMEOUT)
        : Math.min(Math.max(MIN_TIMEOUT, reading), ACTION_TIMEOUT);
}

const TONE_ICONS: Partial<Record<Tone, IconComponent | null>> = {
    neutral: null,
    success: CircleCheck,
    danger: CircleAlert,
    warning: TriangleAlert,
    info: Info,
};

/** Tones that color the edge of a toast: what needs a look. */
const EDGE_TONES = new Set<Tone>(['warning', 'danger']);

/** Opens a path of the app with its router. */
type Navigate = (href: string) => void;

interface ToastContextValue extends Toasts {
    /** Sets how far toasts rise above what sticks to the bottom of the page, by who sets it. */
    setOffset(id: object, height: number | null): void;
    /** Sets the router of the links of toasts, by who sets it: the last one set wins. */
    setNavigate(id: object, navigate: Navigate | null): void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/** Shows toasts in the closest `PanneauRoot`. */
export function useToast(): Toasts {
    const toasts = use(ToastContext);
    if (toasts === null) {
        throw new Error('useToast() must be used inside <PanneauRoot>.');
    }
    return toasts;
}

/** What `useUndoToast()` shows: what was just done, and what undoes it. */
export interface UndoToastContent {
    /** What was done to what: "“Intro” removed". */
    title: string;
    /** What the toast says once it is undone, in place of the first one: "“Intro” put back". */
    undoneTitle: string;
    /** Puts back what was done. */
    onUndo: () => void;
}

/**
 * Offers "Undo" for what was just done, in a toast of the closest `PanneauRoot` (decision 0063):
 * the toast says what was done and has "Undo" for about 10 seconds; once undone, a short toast
 * says so in its place. Returns the key of the toast, the one given in its options or a new one.
 *
 * Its toasts close when the component unmounts: the undo of a field that is gone (the page
 * changed, or the form shows another item) would change a value nobody sees.
 *
 * `null` outside a `PanneauRoot`, where there is no toast region: a component that works without
 * the app does what it does at once, without an undo.
 */
export function useUndoToast():
    ((content: UndoToastContent, options?: Pick<ToastOptions, 'key'>) => string) | null {
    const toasts = use(ToastContext);
    const intl = usePanneauIntl();
    // The toasts that still offer "Undo", by key, each with its own token: a toast replaced by a
    // later one of the same key forgets nothing of the later one when it closes
    const pending = useRef<Map<string, object>>(new Map());
    useEffect(() => {
        const keys = pending.current;
        return () => {
            for (const key of keys.keys()) {
                toasts?.close(key);
            }
            keys.clear();
        };
    }, [toasts]);
    if (toasts === null) {
        return null;
    }
    return ({ title, undoneTitle, onUndo }, { key } = {}) => {
        const token = {};
        let shown = '';
        shown = toasts.show(
            {
                title,
                action: {
                    label: intl.formatMessage(messages.undo),
                    onAction: () => {
                        onUndo();
                        // In place of the first one, which closes as its action is pressed
                        toasts.show({ title: undoneTitle }, { key: shown });
                    },
                },
            },
            {
                ...(key !== undefined ? { key } : {}),
                // Undone, replaced or closed: nothing left to close
                onClose: () => {
                    if (pending.current.get(shown) === token) {
                        pending.current.delete(shown);
                    }
                },
            },
        );
        pending.current.set(shown, token);
        return shown;
    };
}

/**
 * Gives the links of toasts the router of a component under the `PanneauRoot`, while it is mounted:
 * the toasts render in the root, above a `RouterProvider` that it renders itself, as the shell of
 * the app does. An app whose `RouterProvider` wraps the `PanneauRoot` doesn't need it. Without a
 * router, the link of a toast is an ordinary link: the browser loads its page.
 */
export function useToastNavigate(navigate: (href: string) => void): void {
    const toasts = use(ToastContext);
    // The latest one, without registering again on each render
    const latest = useRef(navigate);
    useEffect(() => {
        latest.current = navigate;
    });
    useEffect(() => {
        if (toasts === null) {
            return undefined;
        }
        const id = {};
        toasts.setNavigate(id, (href) => latest.current(href));
        return () => toasts.setNavigate(id, null);
    }, [toasts]);
}

/** How far from the bottom of the viewport an element can end and still stick to it (the frame's gutter). */
const STUCK_SLACK = 32;

/**
 * How far the toasts rise above an element: from its top to the bottom of the viewport, when it
 * covers the bottom of the viewport, as a sticky footer does once the page scrolls. `0` when it
 * shows higher, as the footer of a short form does, after its last field: toasts then stay at the
 * bottom, rather than floating where nothing is.
 */
export function getToastOffset(rect: Pick<DOMRect, 'top' | 'bottom' | 'height'>, viewport: number) {
    const stuck = rect.height > 0 && rect.top < viewport && rect.bottom >= viewport - STUCK_SLACK;
    return stuck ? Math.ceil(viewport - rect.top) : 0;
}

/**
 * Raises the toasts above an element that sticks to the bottom of the page, such as the footer of
 * a form, while it is mounted and `active` and it covers the bottom of the viewport: the space it
 * takes there becomes the `--panneau-frame-bottom` of the region. Measured again when the page
 * scrolls or resizes. Toasts at the top ignore it.
 */
export function useToastOffset(ref: RefObject<HTMLElement | null>, active = true): void {
    const toasts = use(ToastContext);
    useEffect(() => {
        const element = ref.current;
        if (toasts === null || element === null || !active) {
            return undefined;
        }
        const id = {};
        let frame: number | null = null;
        const measure = () => {
            frame = null;
            toasts.setOffset(
                id,
                getToastOffset(element.getBoundingClientRect(), window.innerHeight),
            );
        };
        // Once per frame, however many scroll events
        const schedule = () => {
            if (frame === null) {
                frame = requestAnimationFrame(measure);
            }
        };
        measure();
        const observer =
            typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
        observer?.observe(element);
        // Any scroll: the page may scroll in an element of the frame rather than the window
        window.addEventListener('scroll', schedule, { capture: true, passive: true });
        window.addEventListener('resize', schedule, { passive: true });
        return () => {
            observer?.disconnect();
            window.removeEventListener('scroll', schedule, { capture: true });
            window.removeEventListener('resize', schedule);
            if (frame !== null) {
                cancelAnimationFrame(frame);
            }
            toasts.setOffset(id, null);
        };
    }, [ref, toasts, active]);
}

/**
 * Runs a change of the toasts in a view transition, where the browser has them: a toast that closes
 * fades out, and the others slide into its place (decision 0081). At once without them, or when the
 * system asks for less motion.
 */
export function wrapToastUpdate(update: () => void): void {
    if (prefersReducedMotion() || typeof document.startViewTransition !== 'function') {
        update();
        return;
    }
    const transition = document.startViewTransition({
        update: () => flushSync(update),
        types: ['panneau-toast'],
    });
    // A change that comes during the transition skips it, and the update still runs: nothing to
    // report.
    transition.ready.catch(() => undefined);
}

/**
 * The toasts of a region: `show()` with keys over React Aria's queue, and the offsets of what
 * sticks to the bottom of the page.
 */
function createToasts(
    queue: AriaToastQueue<ToastContent>,
    setOffsets: Dispatch<SetStateAction<ReadonlyMap<object, number>>>,
    setNavigates: Dispatch<SetStateAction<ReadonlyMap<object, Navigate>>>,
): ToastContextValue {
    // The toast shown for each key given to show(), and back.
    const shown = new Map<string, string>();
    const keys = new Map<string, string>();
    const forget = (added: string) => {
        const own = keys.get(added);
        if (own !== undefined && shown.get(own) === added) {
            shown.delete(own);
        }
        keys.delete(added);
    };
    return {
        show(content, { key, timeout, onClose } = {}) {
            const delay = timeout === undefined ? getToastTimeout(content) : timeout;
            const previous = key !== undefined ? shown.get(key) : undefined;
            if (previous !== undefined) {
                keys.delete(previous);
                queue.close(previous);
            }
            let added = '';
            added = queue.add(content, {
                ...(delay !== null ? { timeout: delay } : {}),
                onClose: () => {
                    forget(added);
                    onClose?.();
                },
            });
            if (key === undefined) {
                return added;
            }
            shown.set(key, added);
            keys.set(added, key);
            return key;
        },
        close(key) {
            queue.close(shown.get(key) ?? key);
        },
        setNavigate(id, navigate) {
            setNavigates((current) => {
                const next = new Map(current);
                if (navigate === null) {
                    next.delete(id);
                } else {
                    next.set(id, navigate);
                }
                return next;
            });
        },
        setOffset(id, height) {
            setOffsets((current) => {
                const next = new Map(current);
                if (height === null) {
                    next.delete(id);
                } else {
                    next.set(id, height);
                }
                return next;
            });
        },
    };
}

export interface ToastProviderProps {
    children?: ReactNode;
    /** Where the toasts show. Defaults to `bottom`. */
    placement?: ToastPlacement;
    /** Class names that give the region its tokens, since it renders in the body. */
    regionClassName?: string;
    regionProps?: Record<`data-${string}`, string | undefined>;
}

/**
 * Holds the toasts of a `PanneauRoot` and renders them in an accessible region (decision 0062): at
 * the bottom by default, one per key, at most three, the older ones folded behind the newest until
 * the region is hovered or focused, where their timers pause.
 */
export function ToastProvider({
    children,
    placement = 'bottom',
    regionClassName,
    regionProps,
}: ToastProviderProps) {
    const intl = usePanneauIntl();
    const [queue] = useState(
        () =>
            new AriaToastQueue<ToastContent>({
                maxVisibleToasts: MAX_VISIBLE_TOASTS,
                wrapUpdate: wrapToastUpdate,
            }),
    );
    const [offsets, setOffsets] = useState<ReadonlyMap<object, number>>(() => new Map());
    const [navigates, setNavigates] = useState<ReadonlyMap<object, Navigate>>(() => new Map());
    const [toasts] = useState(() => createToasts(queue, setOffsets, setNavigates));
    const offset = Math.max(0, ...offsets.values());
    const navigate = [...navigates.values()].at(-1);
    const region = (
        <AriaToastRegion
            queue={queue}
            aria-label={intl.formatMessage(messages.notifications)}
            className={cx('panneau-toast-region', regionClassName, styles.region)}
            data-placement={placement}
            style={{ '--panneau-frame-bottom': `${offset}px` } as CSSProperties}
            {...regionProps}
        >
            {({ toast }) => {
                const tone = toast.content.tone ?? 'neutral';
                const icon = TONE_ICONS[tone] ?? null;
                const { action } = toast.content;
                return (
                    <AriaToast
                        toast={toast}
                        style={{ viewTransitionName: `panneau-toast-${toast.key}` }}
                        className={cx(
                            'panneau-toast',
                            styles.toast,
                            toneClass(tone),
                            EDGE_TONES.has(tone) && styles.edge,
                        )}
                    >
                        {icon !== null ? (
                            <span className={styles.icon}>
                                <Icon icon={icon} size="md" />
                            </span>
                        ) : null}
                        <AriaToastContent className={styles.content}>
                            <Text slot="title" className={styles.title}>
                                {toast.content.title}
                            </Text>
                            {toast.content.description !== undefined ? (
                                <Text slot="description" className={styles.description}>
                                    {toast.content.description}
                                </Text>
                            ) : null}
                        </AriaToastContent>
                        <div className={styles.actions}>
                            {action?.href !== undefined ? (
                                <LinkButton
                                    href={action.href}
                                    external={action.external ?? false}
                                    size="sm"
                                    tone="accent"
                                    appearance="ghost"
                                    onPress={(event) => {
                                        // A link opened in another tab leaves the page as it
                                        // is, toast included: it closes on its own timer.
                                        const elsewhere =
                                            action.external === true ||
                                            event.metaKey ||
                                            event.ctrlKey ||
                                            event.shiftKey ||
                                            event.altKey;
                                        if (!elsewhere) {
                                            queue.close(toast.key);
                                        }
                                    }}
                                >
                                    {action.label}
                                </LinkButton>
                            ) : action !== undefined ? (
                                <Button
                                    size="sm"
                                    tone="accent"
                                    appearance="ghost"
                                    onPress={() => {
                                        action.onAction();
                                        queue.close(toast.key);
                                    }}
                                >
                                    {action.label}
                                </Button>
                            ) : null}
                            <IconButton
                                slot="close"
                                icon={X}
                                size="sm"
                                label={intl.formatMessage(messages.close)}
                                showTooltip={false}
                            />
                        </div>
                    </AriaToast>
                );
            }}
        </AriaToastRegion>
    );
    return (
        <ToastContext value={toasts}>
            {children}
            {navigate !== undefined ? (
                <RouterProvider navigate={navigate}>{region}</RouterProvider>
            ) : (
                region
            )}
        </ToastContext>
    );
}
