import { createContext } from 'react';

/**
 * Where the widgets of a grid say that their source is unavailable (a `503`, decision 0123), for
 * the page that holds them to say it once: `report(id, true)` while it is, `false` after. Outside
 * the lazy code of the dashboard, so that the page of an item provides it.
 */
export const WidgetAvailabilityContext = createContext<{
    report: (widget: string, unavailable: boolean) => void;
} | null>(null);
