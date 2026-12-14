import { useState } from 'react';

import { appMessages } from '@panneau/intl/internal';
import { usePanneauIntl } from '@panneau/ui';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

/**
 * The time of day of a date, in the browser's time zone: the morning from 5 to noon, the afternoon
 * until 6 pm, the evening until midnight, then the night.
 */
export function timeOfDay(date: Date): TimeOfDay {
    const hour = date.getHours();
    if (hour < 5) {
        return 'night';
    }
    if (hour < 12) {
        return 'morning';
    }
    return hour < 18 ? 'afternoon' : 'evening';
}

export interface WelcomeProps {
    name: string;
    className?: string | undefined;
}

/** The welcome of the home page, under the name of the app: by the time of day, with the user's name. */
export function Welcome({ name, className }: WelcomeProps) {
    const intl = usePanneauIntl();
    // The time when the page opened: the greeting doesn't change while it stays open
    const [time] = useState(() => timeOfDay(new Date()));
    return <p className={className}>{intl.formatMessage(appMessages.welcome, { name, time })}</p>;
}
